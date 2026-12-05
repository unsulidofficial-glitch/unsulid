import {
  Injectable,
  UnauthorizedException,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { DbStoreService, ProductRecord } from '@/database/db-store.service';
import { PrismaService } from '@/database/prisma.service';
import { ShiprocketService } from '@/modules/shipping/shiprocket.service';
import * as bcrypt from 'bcrypt';
import * as crypto from 'crypto';
import { buildShippingLabelsPdf } from './pdf-label.util';
import {
  AdminLoginDto,
  CreateProductDto,
  UpdateProductPriceDto,
  CreateCouponDto,
  UpdateCouponDto,
  UpdateShippingSettingsDto,
  UpdateCodSettingsDto,
  UpdatePaymentSettingsDto,
  UpdateStorefrontSettingsDto,
  UpdateOrderStatusDto,
} from './admin.dto';

@Injectable()
export class AdminService {
  constructor(
    private readonly store: DbStoreService,
    private readonly prisma: PrismaService,
    private readonly shiprocketService: ShiprocketService
  ) {}

  async login(dto: AdminLoginDto) {
    const admin = this.store.adminUsers.find(
      (a) => a.email.toLowerCase() === dto.email.trim().toLowerCase() && a.isActive
    );

    if (!admin) {
      throw new UnauthorizedException('Invalid admin email or password');
    }

    const isValid = await bcrypt.compare(dto.password, admin.passwordHash);
    if (!isValid) {
      throw new UnauthorizedException('Invalid admin email or password');
    }

    const token = this.createSignedAdminToken(admin);
    const expiresAt = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000); // 1 year persistent session

    this.store.sessions.push({
      token,
      userId: admin.id,
      expiresAt,
    });

    this.store.logAdminAction(
      admin.email,
      'ADMIN_LOGIN',
      'AdminUser',
      admin.id,
      null,
      { role: admin.role }
    );

    return {
      success: true,
      message: 'Admin authenticated successfully',
      token,
      admin: {
        id: admin.id,
        email: admin.email,
        name: admin.name,
        role: admin.role,
      },
    };
  }

  private createSignedAdminToken(admin: { id: string; email: string; role: string }): string {
    const secret =
      process.env.ADMIN_SESSION_SECRET ||
      process.env.JWT_SECRET ||
      process.env.SESSION_SECRET ||
      'unsulid_admin_persistent_secret_2026';
    const now = Date.now();
    const payload = {
      sub: admin.id,
      email: admin.email,
      role: admin.role,
      iat: now,
      exp: now + 365 * 24 * 60 * 60 * 1000, // 365 days
      jti: crypto.randomBytes(8).toString('hex'),
    };
    const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
    const sig = crypto.createHmac('sha256', secret).update(encoded).digest('base64url');
    return `adm_v2_${encoded}.${sig}`;
  }

  revokeSessionToken(token?: string | null) {
    if (token) {
      this.store.revokedAdminTokens.add(token);
      this.store.sessions = this.store.sessions.filter((s) => s.token !== token);
    }
  }

  registerAdminDevice(
    adminEmail: string,
    payload: { deviceId?: string; deviceName?: string; platform?: string; appVersion?: string }
  ) {
    const cleanId = String(payload?.deviceId || 'unknown').trim().slice(0, 80);
    const cleanName = String(payload?.deviceName || 'Registered Device').trim().slice(0, 80);
    const now = new Date();
    const existing = this.store.adminDevices.find(
      (d) => d.deviceId === cleanId && d.adminEmail.toLowerCase() === adminEmail.toLowerCase()
    );
    if (existing) {
      existing.deviceName = cleanName;
      existing.platform = payload?.platform || existing.platform || 'Android APK';
      if (payload?.appVersion) existing.appVersion = payload.appVersion;
      existing.lastSeenAt = now;
    } else {
      this.store.adminDevices.unshift({
        deviceId: cleanId,
        deviceName: cleanName,
        adminEmail,
        platform: payload?.platform || 'Android APK',
        appVersion: payload?.appVersion,
        lastSeenAt: now,
        registeredAt: now,
      });
    }
    return {
      success: true,
      devices: this.store.adminDevices.filter(
        (d) => d.adminEmail.toLowerCase() === adminEmail.toLowerCase()
      ),
    };
  }

  getRegisteredDevices(adminEmail: string) {
    return this.store.adminDevices.filter(
      (d) => d.adminEmail.toLowerCase() === adminEmail.toLowerCase()
    );
  }

  // 11A. Admin Dashboard Overview Stats
  getDashboardStats() {
    const orders = this.store.orders;

    // Exclude CANCELLED and unpaid abandoned PAYMENT_PENDING/FAILED orders from revenue & active counts
    const revenueOrders = orders.filter(
      (o) => !['CANCELLED', 'PAYMENT_PENDING', 'FAILED'].includes(o.orderStatus)
    );
    const totalOrders = revenueOrders.length;
    const totalSales = revenueOrders.reduce((acc, o) => acc + o.grandTotal, 0);

    const pendingOrders = orders.filter((o) =>
      ['PENDING', 'CONFIRMED', 'PROCESSING', 'PACKED'].includes(o.orderStatus)
    ).length;

    const deliveredOrders = orders.filter((o) => o.orderStatus === 'DELIVERED').length;
    const cancelledOrders = orders.filter((o) => o.orderStatus === 'CANCELLED').length;
    const prepaidOrders = revenueOrders.filter((o) => o.paymentMethod === 'PREPAID').length;
    const codOrders = revenueOrders.filter((o) => o.paymentMethod === 'COD').length;

    // Bestseller calculations
    const productStats: Record<string, { name: string; unitsSold: number; revenue: number }> = {};
    for (const p of this.store.products) {
      productStats[p.id] = { name: p.name, unitsSold: 0, revenue: 0 };
    }

    for (const ord of revenueOrders) {
      for (const item of ord.items) {
        if (!productStats[item.productId]) {
          productStats[item.productId] = { name: item.productName, unitsSold: 0, revenue: 0 };
        }
        productStats[item.productId].unitsSold += item.quantity;
        productStats[item.productId].revenue += item.subtotal;
      }
    }

    const bestSellers = Object.values(productStats).sort((a, b) => b.unitsSold - a.unitsSold);

    // Progressive stock alert milestones:
    // - 60% remaining (40% sold): single alert
    // - 40% remaining: single alert
    // - <40% remaining: alert every 5% drop & repeat until Admin taps "Got It"
    const stockAlerts = this.store.products
      .map((p) => {
        const baseline = Math.max(p.initialStock || 100, p.stock || 1);
        const remainingPercent = Math.max(0, Math.min(100, Math.round((p.stock / baseline) * 100)));
        const existingAck = this.store.stockAlertAcks[p.id];

        if (remainingPercent > 60 && existingAck) {
          delete this.store.stockAlertAcks[p.id];
        } else if (existingAck && remainingPercent > existingAck.acknowledgedPercent + 5) {
          delete this.store.stockAlertAcks[p.id];
        }

        const ack = this.store.stockAlertAcks[p.id];
        let milestoneKey: string | null = null;
        let milestoneLabel = '';
        let isCriticalRepeat = false;
        let needsGotItAck = false;

        if (remainingPercent < 40) {
          const stepBand = Math.floor(remainingPercent / 5) * 5;
          milestoneKey = `CRITICAL_${stepBand}`;
          milestoneLabel = `CRITICAL: Only ${remainingPercent}% (${p.stock} units) left!`;
          isCriticalRepeat = true;
          needsGotItAck = !ack || ack.acknowledgedPercent > stepBand;
        } else if (remainingPercent === 40) {
          milestoneKey = 'STAGE_40';
          milestoneLabel = `40% stock remaining (${p.stock} units left)`;
          needsGotItAck = !ack || ack.acknowledgedPercent > 40;
        } else if (remainingPercent <= 60) {
          milestoneKey = 'STAGE_60';
          milestoneLabel = `60% stock remaining — 40% sold (${p.stock} units left)`;
          needsGotItAck = !ack || ack.acknowledgedPercent > 60;
        }

        return {
          id: p.id,
          name: p.name,
          slug: p.slug,
          stock: p.stock,
          initialStock: baseline,
          remainingPercent,
          milestoneKey,
          milestoneLabel,
          isCriticalRepeat,
          needsGotItAck,
          isThirtyPercentLow: remainingPercent <= 40,
        };
      })
      .filter((p) => Boolean(p.milestoneKey));

    const lowStockProducts = stockAlerts;

    const recentOrders = orders
      .filter((o) => o.orderStatus !== 'PAYMENT_PENDING' && o.orderStatus !== 'FAILED')
      .slice(0, 10)
      .map((o) => this.store.formatOrderAlert(o));

    return {
      totalOrders,
      totalSales,
      pendingOrders,
      deliveredOrders,
      cancelledOrders,
      prepaidOrders,
      codOrders,
      bestSellers,
      lowStockProducts,
      stockAlerts,
      recentOrders,
    };
  }

  acknowledgeStockAlert(adminEmail: string, productId: string) {
    const product = this.store.products.find(
      (p) => p.id === productId || p.slug.toLowerCase() === productId.toLowerCase()
    );
    if (!product) {
      throw new NotFoundException(`Product '${productId}' not found`);
    }
    const baseline = Math.max(product.initialStock || 100, product.stock || 1);
    const remainingPercent = Math.max(0, Math.min(100, Math.round((product.stock / baseline) * 100)));
    const ackBand = remainingPercent < 40 ? Math.floor(remainingPercent / 5) * 5 : remainingPercent;

    this.store.stockAlertAcks[product.id] = {
      acknowledgedPercent: ackBand,
      acknowledgedAt: new Date(),
    };

    this.store.logAdminAction(
      adminEmail,
      'ACK_STOCK_ALERT',
      'Product',
      product.id,
      null,
      { remainingPercent, acknowledgedBand: ackBand }
    );

    return {
      success: true,
      message: `Stock alert acknowledged for ${product.name} at ${remainingPercent}% remaining.`,
      productId: product.id,
      acknowledgedPercent: ackBand,
    };
  }

  getOrderEventsStream() {
    return this.store.orderEvents$.asObservable();
  }

  // 11B. Product Management
  getAllProducts() {
    return this.store.products;
  }

  updateProductPrice(adminEmail: string, slugOrId: string, dto: UpdateProductPriceDto) {
    const product = this.store.products.find(
      (p) => p.id === slugOrId || p.slug.toLowerCase() === slugOrId.toLowerCase()
    );
    if (!product) {
      throw new NotFoundException(`Product '${slugOrId}' not found`);
    }

    const prevSnapshot = {
      sellingPrice: product.sellingPrice,
      mrp: product.mrp,
      discountPrice: product.discountPrice,
      stock: product.stock,
      status: product.status,
    };

    product.sellingPrice = dto.sellingPrice;
    if (dto.mrp !== undefined) product.mrp = dto.mrp;
    if (dto.discountPrice !== undefined) product.discountPrice = dto.discountPrice;
    if (dto.stock !== undefined) {
      product.stock = dto.stock;
      if (dto.stock > (product.initialStock || 0)) {
        product.initialStock = dto.stock;
      }
    }
    if (dto.description !== undefined) product.description = dto.description;
    if (dto.status !== undefined) product.status = dto.status;
    product.updatedAt = new Date();

    this.store.logAdminAction(
      adminEmail,
      'UPDATE_PRODUCT_PRICE_AND_STOCK',
      'Product',
      product.id,
      prevSnapshot,
      {
        sellingPrice: product.sellingPrice,
        mrp: product.mrp,
        discountPrice: product.discountPrice,
        stock: product.stock,
        status: product.status,
      }
    );

    return {
      success: true,
      message: `Product '${product.name}' updated successfully. Selling price is now ₹${product.sellingPrice}`,
      product,
    };
  }

  createProduct(adminEmail: string, dto: CreateProductDto) {
    const slug = (dto.slug || dto.name)
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');

    const existing = this.store.products.find(
      (p) => p.slug.toLowerCase() === slug.toLowerCase()
    );
    if (existing) {
      throw new BadRequestException(`A product with slug '${slug}' already exists`);
    }

    const mrp = dto.mrp || dto.sellingPrice;
    const images =
      dto.images && dto.images.length > 0
        ? dto.images.map((img, idx) => ({
            id: `img_${slug}_${idx + 1}`,
            url: img.url,
            altText: img.altText || `${dto.name} Flacon`,
            isPrimary: idx === 0,
          }))
        : [
            {
              id: `img_${slug}_1`,
              url: dto.imageUrl || '/images/banners/hero-quiet-luxury.jpg',
              altText: `${dto.name} Luxury Eau de Parfum`,
              isPrimary: true,
            },
          ];

    const newProduct: ProductRecord = {
      id: `prod_${slug}_${Date.now()}`,
      name: dto.name.trim(),
      slug,
      description: dto.description.trim(),
      mrp,
      sellingPrice: dto.sellingPrice,
      discountPrice: dto.discountPrice,
      status: dto.status || 'ACTIVE',
      category: dto.category || 'Everyday Fragrance',
      occasion: dto.occasion || 'Daily Wear, Special Occasions',
      brandPersonality: dto.brandPersonality || 'Signature, Sophisticated, Long Lasting',
      bottleSize: dto.bottleSize || '50ml Eau de Parfum',
      isPurchasable: (dto.status || 'ACTIVE') === 'ACTIVE',
      stock: dto.stock !== undefined ? dto.stock : 100,
      initialStock: dto.stock !== undefined ? dto.stock : 100,
      images,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    this.store.products.unshift(newProduct);

    this.store.logAdminAction(
      adminEmail,
      'CREATE_PRODUCT',
      'Product',
      newProduct.id,
      null,
      newProduct
    );

    return {
      success: true,
      message: `Product '${newProduct.name}' created successfully`,
      product: newProduct,
    };
  }

  deleteProduct(adminEmail: string, slugOrId: string) {
    const idx = this.store.products.findIndex(
      (p) => p.id === slugOrId || p.slug.toLowerCase() === slugOrId.toLowerCase()
    );
    if (idx === -1) {
      throw new NotFoundException(`Product '${slugOrId}' not found`);
    }

    const removed = this.store.products[idx];
    this.store.products.splice(idx, 1);

    this.store.logAdminAction(
      adminEmail,
      'DELETE_PRODUCT',
      'Product',
      removed.id,
      removed,
      null
    );

    return {
      success: true,
      message: `Product '${removed.name}' removed successfully`,
    };
  }

  // 11C. Coupons Management
  getAllCoupons() {
    return this.store.coupons;
  }

  createCoupon(adminEmail: string, dto: CreateCouponDto) {
    const code = dto.code.trim().toUpperCase();
    if (this.store.coupons.some((c) => c.code === code)) {
      throw new BadRequestException(`Coupon code '${code}' already exists`);
    }

    const coupon = {
      id: 'cpn_' + crypto.randomUUID(),
      code,
      name: dto.name.trim(),
      discountType: dto.discountType,
      discountValue: dto.discountValue,
      minOrderValue: dto.minOrderValue,
      maxDiscount: dto.maxDiscount,
      usageLimit: dto.usageLimit,
      perUserLimit: dto.perUserLimit ?? 1,
      usedCount: 0,
      startDate: new Date(),
      endDate: new Date(dto.endDate),
      isActive: dto.isActive ?? true,
    };

    this.store.coupons.push(coupon);
    this.store.logAdminAction(adminEmail, 'CREATE_COUPON', 'Coupon', coupon.id, null, coupon);

    return { success: true, message: `Coupon '${code}' created successfully`, coupon };
  }

  toggleCoupon(adminEmail: string, id: string) {
    const coupon = this.store.coupons.find((c) => c.id === id);
    if (!coupon) throw new NotFoundException('Coupon not found');

    const prev = coupon.isActive;
    coupon.isActive = !coupon.isActive;

    this.store.logAdminAction(
      adminEmail,
      'TOGGLE_COUPON_ACTIVE',
      'Coupon',
      coupon.id,
      { isActive: prev },
      { isActive: coupon.isActive }
    );

    return {
      success: true,
      message: `Coupon '${coupon.code}' is now ${coupon.isActive ? 'ACTIVE' : 'INACTIVE'}`,
      coupon,
    };
  }

  deleteCoupon(adminEmail: string, id: string) {
    const coupon = this.store.coupons.find((c) => c.id === id);
    if (!coupon) throw new NotFoundException('Coupon not found');

    this.store.coupons = this.store.coupons.filter((c) => c.id !== id);
    this.store.logAdminAction(adminEmail, 'DELETE_COUPON', 'Coupon', id, coupon, null);

    return { success: true, message: 'Coupon deleted successfully' };
  }

  // 11D. Shipping Settings
  updateShippingSettings(adminEmail: string, dto: UpdateShippingSettingsDto) {
    const prev = {
      freeShippingThreshold: this.store.settings.freeShippingThreshold,
      standardShippingFee: this.store.settings.standardShippingFee,
    };

    this.store.settings.freeShippingThreshold = dto.freeShippingThreshold;
    this.store.settings.standardShippingFee = dto.standardShippingFee;

    this.store.logAdminAction(
      adminEmail,
      'UPDATE_SHIPPING_SETTINGS',
      'StoreSettings',
      'shipping',
      prev,
      dto
    );

    return {
      success: true,
      message: `Shipping settings updated: Free shipping above ₹${dto.freeShippingThreshold}, standard fee ₹${dto.standardShippingFee}`,
      settings: this.store.settings,
    };
  }

  // 11E. COD Settings
  updateCodSettings(adminEmail: string, dto: UpdateCodSettingsDto) {
    const prev = {
      codEnabled: this.store.settings.codEnabled,
      codHandlingFee: this.store.settings.codHandlingFee,
      minCodOrderValue: this.store.settings.minCodOrderValue,
      maxCodOrderValue: this.store.settings.maxCodOrderValue,
    };

    this.store.settings.codEnabled = dto.codEnabled;
    this.store.settings.codHandlingFee = dto.codHandlingFee;
    this.store.settings.minCodOrderValue = dto.minCodOrderValue;
    this.store.settings.maxCodOrderValue = dto.maxCodOrderValue;
    if (dto.restrictedPinCodes) {
      this.store.settings.restrictedPinCodes = dto.restrictedPinCodes;
    }

    this.store.logAdminAction(
      adminEmail,
      'UPDATE_COD_SETTINGS',
      'StoreSettings',
      'cod',
      prev,
      dto
    );

    return {
      success: true,
      message: `COD settings updated: COD ${dto.codEnabled ? 'ENABLED' : 'DISABLED'}, handling fee ₹${dto.codHandlingFee}`,
      settings: this.store.settings,
    };
  }

  // 11F. Payment Settings
  updatePaymentSettings(adminEmail: string, dto: UpdatePaymentSettingsDto) {
    const prev = {
      prepaidEnabled: this.store.settings.prepaidEnabled,
      codEnabled: this.store.settings.codEnabled,
    };

    this.store.settings.prepaidEnabled = dto.prepaidEnabled;
    this.store.settings.codEnabled = dto.codEnabled;

    this.store.logAdminAction(
      adminEmail,
      'UPDATE_PAYMENT_SETTINGS',
      'StoreSettings',
      'payments',
      prev,
      dto
    );

    return {
      success: true,
      message: 'Payment settings updated successfully',
      settings: this.store.settings,
    };
  }

  // 11G. Storefront Settings
  updateStorefrontSettings(adminEmail: string, dto: UpdateStorefrontSettingsDto) {
    const prev = {
      announcementBarMessage: this.store.settings.announcementBarMessage,
      storePhone: this.store.settings.storePhone,
      storeEmail: this.store.settings.storeEmail,
    };

    this.store.settings.announcementBarMessage = dto.announcementBarMessage;
    if (dto.storePhone) this.store.settings.storePhone = dto.storePhone;
    if (dto.storeEmail) this.store.settings.storeEmail = dto.storeEmail;

    this.store.logAdminAction(
      adminEmail,
      'UPDATE_STOREFRONT_SETTINGS',
      'StoreSettings',
      'storefront',
      prev,
      dto
    );

    return {
      success: true,
      message: 'Storefront announcement and contact details updated successfully',
      settings: this.store.settings,
    };
  }

  // 11H. Customer Management
  getAllCustomers(search?: string) {
    let users = this.store.users;
    if (search && search.trim()) {
      const q = search.trim().toLowerCase();
      users = users.filter(
        (u) =>
          (u.phone && u.phone.toLowerCase().includes(q)) ||
          (u.name && u.name.toLowerCase().includes(q)) ||
          (u.email && u.email.toLowerCase().includes(q))
      );
    }

    return users.map((u) => {
      const userOrders = this.store.orders.filter((o) => o.userId === u.id);
      const totalSpent = userOrders.reduce((sum, o) => sum + o.grandTotal, 0);
      const addresses = this.store.addresses.filter((a) => a.userId === u.id);

      return {
        id: u.id,
        phone: u.phone || null,
        name: u.name || null,
        email: u.email || null,
        avatarUrl: u.avatarUrl || null,
        city: u.city || null,
        state: u.state || null,
        isGoogleAccount: Boolean(u.googleId),
        isBlocked: u.isBlocked,
        totalOrders: userOrders.length,
        totalSpent,
        addressesCount: addresses.length,
        createdAt: u.createdAt,
      };
    });
  }

  async toggleBlockCustomer(adminEmail: string, userId: string) {
    const user = this.store.users.find((u) => u.id === userId);
    if (!user) throw new NotFoundException('Customer not found');

    const prev = user.isBlocked;
    user.isBlocked = !user.isBlocked;

    if (this.prisma.isConnected) {
      await this.prisma.user
        .update({ where: { id: user.id }, data: { isBlocked: user.isBlocked } })
        .catch(() => {});
    }

    this.store.logAdminAction(
      adminEmail,
      'TOGGLE_CUSTOMER_RESTRICTION',
      'User',
      user.id,
      { isBlocked: prev },
      { isBlocked: user.isBlocked }
    );

    return {
      success: true,
      message: `Customer account ${user.email || user.phone || user.id} is now ${user.isBlocked ? 'RESTRICTED' : 'ACTIVE'}`,
      isBlocked: user.isBlocked,
    };
  }

  // 11I. Order Management
  getAllOrders(filters: {
    status?: string;
    paymentMethod?: string;
    search?: string;
  } = {}) {
    let orders = this.store.orders.filter(
      (o) => o.orderStatus !== 'PAYMENT_PENDING' && o.orderStatus !== 'FAILED'
    );

    if (filters.status) {
      orders = orders.filter((o) => o.orderStatus === filters.status);
    }

    if (filters.paymentMethod) {
      orders = orders.filter((o) => o.paymentMethod === filters.paymentMethod);
    }

    if (filters.search) {
      const q = filters.search.trim().toLowerCase();
      orders = orders.filter(
        (o) =>
          o.orderNumber.toLowerCase().includes(q) ||
          (o.customerSnapshot.phone && o.customerSnapshot.phone.includes(q)) ||
          (o.customerSnapshot.email && o.customerSnapshot.email.toLowerCase().includes(q)) ||
          (o.customerSnapshot.name && o.customerSnapshot.name.toLowerCase().includes(q))
      );
    }

    return [...orders].sort((a, b) => {
      const pinDiff = Number(Boolean(b.isPinned)) - Number(Boolean(a.isPinned));
      if (pinDiff !== 0) return pinDiff;
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }

  togglePinOrder(adminEmail: string, orderId: string) {
    const order = this.store.orders.find((o) => o.id === orderId || o.orderNumber === orderId);
    if (!order) throw new NotFoundException('Order not found');

    order.isPinned = !order.isPinned;
    order.updatedAt = new Date();

    this.store.logAdminAction(
      adminEmail,
      order.isPinned ? 'PIN_ORDER' : 'UNPIN_ORDER',
      'Order',
      order.id,
      null,
      { isPinned: order.isPinned }
    );

    return {
      success: true,
      message: `Order ${order.orderNumber} ${order.isPinned ? 'pinned to top' : 'unpinned'}`,
      isPinned: order.isPinned,
    };
  }

  async deleteCancelledOrder(adminEmail: string, orderId: string) {
    const idx = this.store.orders.findIndex((o) => o.id === orderId || o.orderNumber === orderId);
    if (idx === -1) throw new NotFoundException('Order not found');

    const order = this.store.orders[idx];
    if (order.orderStatus !== 'CANCELLED') {
      throw new BadRequestException('Only CANCELLED orders can be permanently removed');
    }

    this.store.orders.splice(idx, 1);

    if (this.prisma.isConnected) {
      await this.prisma.couponUsage.deleteMany({ where: { orderId: order.id } }).catch(() => {});
      await this.prisma.order.delete({ where: { id: order.id } }).catch(() => {});
    }

    this.store.logAdminAction(
      adminEmail,
      'REMOVE_CANCELLED_ORDER',
      'Order',
      order.id,
      { orderNumber: order.orderNumber },
      null
    );

    return {
      success: true,
      message: `Order #${String(order.orderNumber).replace(/^#/, '')} permanently removed from data center.`,
    };
  }

  exportConfirmedLabelsPdf(orderId?: string): Buffer {
    if (orderId) {
      const target = this.store.orders.find((o) => o.id === orderId || o.orderNumber === orderId);
      if (!target) throw new NotFoundException('Order not found');
      return buildShippingLabelsPdf([target]);
    }
    const confirmedOrders = this.store.orders.filter((o) => o.orderStatus === 'CONFIRMED');
    return buildShippingLabelsPdf(confirmedOrders);
  }

  updateOrderStatus(adminEmail: string, orderId: string, dto: UpdateOrderStatusDto) {
    const order = this.store.orders.find((o) => o.id === orderId || o.orderNumber === orderId);
    if (!order) throw new NotFoundException('Order not found');

    const prevStatus = order.orderStatus;
    order.orderStatus = dto.orderStatus;

    if (dto.orderStatus === 'DELIVERED' && order.paymentMethod === 'COD') {
      order.paymentStatus = 'PAID';
    }

    if (dto.orderStatus === 'CANCELLED' && prevStatus !== 'CANCELLED') {
      // Restore stock once when transitioning to CANCELLED
      for (const item of order.items) {
        const prod = this.store.products.find((p) => p.id === item.productId);
        if (prod) {
          prod.stock += item.quantity;
          if (this.prisma.isConnected) {
            this.prisma.inventory
              .updateMany({
                where: { productId: prod.id },
                data: { quantity: prod.stock },
              })
              .catch(() => {});
          }
        }
      }
    }

    if (dto.trackingAwb && order.shipment) {
      order.shipment.awbNumber = dto.trackingAwb;
    }
    if (dto.courierName && order.shipment) {
      order.shipment.courierName = dto.courierName;
    }
    if (dto.notes) {
      order.notes = dto.notes;
    }
    order.updatedAt = new Date();

    // Synchronize real-time tracking events and Amazon/Flipkart checkpoints
    this.shiprocketService.syncTrackingEventsForStatus(order, dto.orderStatus);

    if (this.prisma.isConnected) {
      this.prisma.order
        .update({
          where: { id: order.id },
          data: {
            orderStatus: order.orderStatus,
            paymentStatus: order.paymentStatus,
            notes: order.notes ?? null,
          },
        })
        .catch(() => {});
    }

    this.store.logAdminAction(
      adminEmail,
      'UPDATE_ORDER_STATUS',
      'Order',
      order.id,
      { orderStatus: prevStatus },
      { orderStatus: order.orderStatus, notes: dto.notes }
    );

    return {
      success: true,
      message: `Order ${order.orderNumber} status changed from ${prevStatus} to ${order.orderStatus}`,
      order,
    };
  }

  getAuditLogs() {
    return this.store.auditLogs;
  }

  exportOrdersToCsv(): string {
    const orders = this.store.orders;
    const headers = [
      'Order Number',
      'Date',
      'Customer Name',
      'Customer Phone',
      'Customer Email',
      'Status',
      'Payment Method',
      'Payment Status',
      'Subtotal',
      'Discount',
      'Shipping Fee',
      'COD Fee',
      'Grand Total',
      'Items',
      'City',
      'State',
      'PIN Code',
    ];

    const rows = orders.map((o) => [
      `"${o.orderNumber}"`,
      `"${new Date(o.createdAt).toISOString()}"`,
      `"${o.customerSnapshot.name || ''}"`,
      `"${o.customerSnapshot.phone || ''}"`,
      `"${o.customerSnapshot.email || ''}"`,
      `"${o.orderStatus}"`,
      `"${o.paymentMethod}"`,
      `"${o.paymentStatus}"`,
      o.subtotal,
      o.discountTotal,
      o.shippingFee,
      o.codFee,
      o.grandTotal,
      `"${o.items.map((i) => `${i.productName} (x${i.quantity})`).join(', ')}"`,
      `"${o.addressSnapshot.city}"`,
      `"${o.addressSnapshot.state}"`,
      `"${o.addressSnapshot.pinCode}"`,
    ]);

    return [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
  }
}

