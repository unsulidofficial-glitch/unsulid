import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { PrismaService } from './prisma.service';
import * as bcrypt from 'bcrypt';
import { Subject } from 'rxjs';

export interface OrderAlertPayload {
  id: string;
  orderNumber: string;
  customerName: string;
  customerPhone?: string;
  city?: string;
  state?: string;
  orderStatus: string;
  paymentStatus: string;
  paymentMethod: string;
  grandTotal: number;
  itemsCount: number;
  itemsSummary: string;
  createdAt: Date | string;
}

export interface ProductRecord {
  id: string;
  name: string;
  slug: string;
  description: string;
  mrp: number;
  sellingPrice: number;
  discountPrice?: number;
  status: 'ACTIVE' | 'COMING_SOON' | 'INACTIVE';
  category: string;
  occasion?: string;
  brandPersonality?: string;
  bottleSize: string;
  isPurchasable: boolean;
  images: { id: string; url: string; altText: string; isPrimary: boolean }[];
  stock: number;
  initialStock?: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface UserRecord {
  id: string;
  googleId?: string;
  email?: string;
  name?: string;
  avatarUrl?: string;
  phone?: string;
  address?: string;
  city?: string;
  state?: string;
  pinCode?: string;
  isBlocked: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface AddressRecord {
  id: string;
  userId: string;
  fullName: string;
  phone: string;
  houseBuilding: string;
  streetLocality: string;
  city: string;
  state: string;
  pinCode: string;
  deliveryInstructions?: string;
  isDefault: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface CartItemRecord {
  productId: string;
  quantity: number;
}

export interface CartRecord {
  id: string;
  userId?: string;
  sessionToken?: string;
  items: CartItemRecord[];
  updatedAt: Date;
}

export interface OrderItemRecord {
  productId: string;
  productName: string;
  productSku: string;
  unitPrice: number;
  mrp: number;
  quantity: number;
  subtotal: number;
  image?: string;
}

export interface OrderRecord {
  id: string;
  orderNumber: string;
  userId: string;
  orderStatus:
    | 'PENDING'
    | 'PAYMENT_PENDING'
    | 'CONFIRMED'
    | 'PROCESSING'
    | 'PACKED'
    | 'SHIPPED'
    | 'OUT_FOR_DELIVERY'
    | 'DELIVERED'
    | 'CANCELLED'
    | 'REFUND_INITIATED'
    | 'REFUNDED'
    | 'FAILED';
  paymentStatus: 'PENDING' | 'PAID' | 'FAILED' | 'REFUNDED';
  paymentMethod: 'PREPAID' | 'COD';
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  customerSnapshot: {
    name?: string;
    phone: string;
    email?: string;
  };
  addressSnapshot: {
    fullName: string;
    phone: string;
    houseBuilding: string;
    streetLocality: string;
    city: string;
    state: string;
    pinCode: string;
    deliveryInstructions?: string;
  };
  items: OrderItemRecord[];
  subtotal: number;
  discountTotal: number;
  shippingFee: number;
  codFee: number;
  grandTotal: number;
  couponCode?: string;
  notes?: string;
  isPinned?: boolean;
  shipment?: {
    awbNumber?: string;
    courierName?: string;
    status: string;
    pickupLocation: string;
    estimatedDelivery?: string;
    deliveryOtp?: string;
    deliveryAssociate?: {
      name: string;
      phone: string;
      courier: string;
    };
    currentMilestoneIndex?: number;
    trackingEvents: {
      status: string;
      activity: string;
      location?: string;
      timestamp: Date;
      isCompleted?: boolean;
      isActive?: boolean;
    }[];
  };
  createdAt: Date;
  updatedAt: Date;
}

export interface CouponRecord {
  id: string;
  code: string;
  name: string;
  discountType: 'PERCENTAGE' | 'FIXED';
  discountValue: number;
  minOrderValue: number;
  maxDiscount?: number;
  usageLimit?: number;
  perUserLimit: number;
  usedCount: number;
  startDate: Date;
  endDate: Date;
  isActive: boolean;
  applicableProductSlugs?: string[];
}

export interface AdminUserRecord {
  id: string;
  email: string;
  name: string;
  passwordHash: string;
  role: 'SUPER_ADMIN' | 'ADMIN' | 'ORDER_MANAGER' | 'PRODUCT_MANAGER';
  isActive: boolean;
  createdAt: Date;
}

export interface AdminDeviceRecord {
  deviceId: string;
  deviceName: string;
  adminEmail: string;
  platform: string;
  appVersion?: string;
  lastSeenAt: Date;
  registeredAt: Date;
}

export interface AuditLogRecord {
  id: string;
  adminEmail: string;
  action: string;
  entityType: string;
  entityId: string;
  previousValue?: any;
  newValue?: any;
  ipAddress?: string;
  createdAt: Date;
}

export interface StoreSettingsRecord {
  storeName: string;
  storeEmail: string;
  storePhone: string;
  currency: string;
  announcementBarMessage: string;
  freeShippingThreshold: number;
  standardShippingFee: number;
  codShippingFee: number;
  codHandlingFee: number;
  codEnabled: boolean;
  prepaidEnabled: boolean;
  minCodOrderValue: number;
  maxCodOrderValue: number;
  restrictedPinCodes: string[];
}

@Injectable()
export class DbStoreService implements OnModuleInit {
  private readonly logger = new Logger(DbStoreService.name);

  // In-memory data store for state-management
  public products: ProductRecord[] = [];
  public users: UserRecord[] = [];
  public sessions: { token: string; userId: string; expiresAt: Date }[] = [];
  public addresses: AddressRecord[] = [];
  public carts: CartRecord[] = [];
  public orders: OrderRecord[] = [];
  public coupons: CouponRecord[] = [];
  public adminUsers: AdminUserRecord[] = [];
  public adminDevices: AdminDeviceRecord[] = [];
  public revokedAdminTokens: Set<string> = new Set();
  public stockAlertAcks: Record<string, { acknowledgedPercent: number; acknowledgedAt: Date }> = {};
  public auditLogs: AuditLogRecord[] = [];
  public settings: StoreSettingsRecord = {
    storeName: 'UNSULID® Fine Fragrances',
    storeEmail: 'concierge@unsulid.com',
    storePhone: '+91 98765 43210',
    currency: 'INR',
    announcementBarMessage: 'Free Shipping on Orders Above ₹999 | 100% Authentic Fragrances',
    freeShippingThreshold: 999,
    standardShippingFee: 99,
    codShippingFee: 99,
    codHandlingFee: 50,
    codEnabled: true,
    prepaidEnabled: true,
    minCodOrderValue: 500,
    maxCodOrderValue: 10000,
    restrictedPinCodes: [],
  };

  constructor(private readonly prisma: PrismaService) {}

  async onModuleInit() {
    await this.seedInitialData();
    await this.prisma.ensureConnected();
    await this.syncWithPostgreSQL();
  }

  private async syncWithPostgreSQL() {
    if (!this.prisma.isConnected) return;

    try {
      // 1. Sync products from PostgreSQL or seed verified defaults if empty
      const dbProductCount = await this.prisma.product.count();
      if (dbProductCount === 0) {
        for (const p of this.products) {
          await this.prisma.product.upsert({
            where: { slug: p.slug },
            update: {},
            create: {
              id: p.id,
              name: p.name,
              slug: p.slug,
              description: p.description,
              mrp: p.mrp,
              sellingPrice: p.sellingPrice,
              discountPrice: p.discountPrice ?? null,
              status: p.status,
              category: p.category,
              occasion: p.occasion,
              brandPersonality: p.brandPersonality,
              bottleSize: p.bottleSize,
              isPurchasable: p.isPurchasable,
              images: {
                create: p.images.map((img, i) => ({
                  url: img.url,
                  altText: img.altText,
                  displayOrder: i,
                  isPrimary: img.isPrimary,
                })),
              },
              inventory: {
                create: {
                  quantity: p.stock,
                },
              },
            },
          });
        }
      } else {
        const dbProducts = await this.prisma.product.findMany({
          include: { images: { orderBy: { displayOrder: 'asc' } }, inventory: true },
        });
        for (const dbProd of dbProducts) {
          const verifiedSeed = this.products.find(
            (s) => s.id === dbProd.id || s.slug === dbProd.slug
          );
          if (verifiedSeed) {
            // Reconcile core verified attributes and live DB stock
            if (dbProd.inventory) {
              verifiedSeed.stock = dbProd.inventory.quantity;
            }
            if (
              Number(dbProd.sellingPrice) !== verifiedSeed.sellingPrice ||
              Number(dbProd.mrp) !== verifiedSeed.mrp ||
              dbProd.bottleSize !== verifiedSeed.bottleSize
            ) {
              await this.prisma.product.update({
                where: { id: dbProd.id },
                data: {
                  mrp: verifiedSeed.mrp,
                  sellingPrice: verifiedSeed.sellingPrice,
                  bottleSize: verifiedSeed.bottleSize,
                  description: verifiedSeed.description,
                },
              });
            }
            if (
              dbProd.images.length > 0 &&
              dbProd.images[0]?.url !== verifiedSeed.images[0]?.url
            ) {
              await this.prisma.productImage.deleteMany({ where: { productId: dbProd.id } });
              await this.prisma.productImage.createMany({
                data: verifiedSeed.images.map((img, i) => ({
                  productId: dbProd.id,
                  url: img.url,
                  altText: img.altText,
                  displayOrder: i,
                  isPrimary: img.isPrimary,
                })),
              });
            }
          } else {
            this.products.push({
              id: dbProd.id,
              name: dbProd.name,
              slug: dbProd.slug,
              description: dbProd.description,
              mrp: Number(dbProd.mrp),
              sellingPrice: Number(dbProd.sellingPrice),
              discountPrice: dbProd.discountPrice ? Number(dbProd.discountPrice) : undefined,
              status: dbProd.status as ProductRecord['status'],
              category: dbProd.category,
              occasion: dbProd.occasion ?? undefined,
              brandPersonality: dbProd.brandPersonality ?? undefined,
              bottleSize: dbProd.bottleSize,
              isPurchasable: dbProd.isPurchasable,
              stock: dbProd.inventory?.quantity ?? 0,
              images: dbProd.images.map((img) => ({
                id: img.id,
                url: img.url,
                altText: img.altText ?? dbProd.name,
                isPrimary: img.isPrimary,
              })),
              createdAt: dbProd.createdAt,
              updatedAt: dbProd.updatedAt,
            });
          }
        }
      }

      // 2. Ensure default seed customer usr_rajesh exists in DB if not already present
      await this.prisma.user.upsert({
        where: { id: 'usr_rajesh' },
        update: {},
        create: {
          id: 'usr_rajesh',
          email: 'rajesh@unsulid.com',
          name: 'Rajesh Kumar',
          phone: '+919568845314',
          address: 'Flat 402, Royal Palms Residency, Ring Road',
          city: 'Surat',
          state: 'Gujarat',
          pinCode: '395007',
        },
      }).catch(() => {});

      const dbUsers = await this.prisma.user.findMany({
        orderBy: { createdAt: 'desc' },
      });

      this.users = dbUsers.map((u) => ({
        id: u.id,
        googleId: u.googleId ?? undefined,
        email: u.email ?? undefined,
        name: u.name ?? undefined,
        avatarUrl: u.avatarUrl ?? undefined,
        phone: u.phone ?? undefined,
        address: u.address ?? undefined,
        city: u.city ?? undefined,
        state: u.state ?? undefined,
        pinCode: u.pinCode ?? undefined,
        isBlocked: u.isBlocked,
        createdAt: u.createdAt,
        updatedAt: u.updatedAt,
      }));

      // 3. Load persisted addresses from PostgreSQL
      const dbAddresses = await this.prisma.address.findMany({
        orderBy: { createdAt: 'desc' },
      });
      this.addresses = dbAddresses.map((a) => ({
        id: a.id,
        userId: a.userId,
        fullName: a.fullName,
        phone: a.phone,
        houseBuilding: a.houseBuilding,
        streetLocality: a.streetLocality,
        city: a.city,
        state: a.state,
        pinCode: a.pinCode,
        deliveryInstructions: a.deliveryInstructions ?? undefined,
        isDefault: a.isDefault,
        createdAt: a.createdAt,
        updatedAt: a.updatedAt,
      }));

      // 4. Load persisted active sessions from PostgreSQL
      const dbSessions = await this.prisma.userSession.findMany({
        where: { expiresAt: { gt: new Date() } },
      });
      for (const s of dbSessions) {
        if (!this.sessions.some((existing) => existing.token === s.token)) {
          this.sessions.push({
            token: s.token,
            userId: s.userId,
            expiresAt: s.expiresAt,
          });
        }
      }

      // 5. Load persisted orders from PostgreSQL (preserving seed order UNS-2026-1001)
      const dbOrders = await this.prisma.order.findMany({
        include: {
          items: true,
          shipments: { include: { trackingEvents: true } },
        },
        orderBy: { createdAt: 'desc' },
      });

      for (const o of dbOrders) {
        if (!this.orders.some((existing) => existing.id === o.id || existing.orderNumber === o.orderNumber)) {
          const ship = o.shipments?.[0];
          this.orders.push({
            id: o.id,
            orderNumber: o.orderNumber,
            userId: o.userId,
            orderStatus: o.orderStatus as OrderRecord['orderStatus'],
            paymentStatus: o.paymentStatus as OrderRecord['paymentStatus'],
            paymentMethod: o.paymentMethod as OrderRecord['paymentMethod'],
            razorpayOrderId: o.razorpayOrderId ?? undefined,
            razorpayPaymentId: o.razorpayPaymentId ?? undefined,
            customerSnapshot: (o.customerSnapshot as any) || {},
            addressSnapshot: (o.addressSnapshot as any) || {},
            items: o.items.map((item) => ({
              productId: item.productId,
              productName: item.productNameSnapshot,
              productSku: item.productSkuSnapshot,
              unitPrice: Number(item.unitPriceSnapshot),
              mrp: Number(item.mrpSnapshot),
              quantity: item.quantity,
              subtotal: Number(item.subtotal),
            })),
            subtotal: Number(o.subtotal),
            discountTotal: Number(o.discountTotal),
            shippingFee: Number(o.shippingFee),
            codFee: Number(o.codFee),
            grandTotal: Number(o.grandTotal),
            couponCode: o.couponCode ?? undefined,
            notes: o.notes ?? undefined,
            shipment: ship
              ? {
                  awbNumber: ship.awbNumber ?? undefined,
                  courierName: ship.courierName ?? undefined,
                  status: ship.status,
                  pickupLocation: ship.pickupLocation,
                  trackingEvents: ship.trackingEvents.map((ev) => ({
                    status: ev.status,
                    activity: ev.activity,
                    location: ev.location ?? undefined,
                    timestamp: ev.timestamp,
                  })),
                }
              : undefined,
            createdAt: o.createdAt,
            updatedAt: o.updatedAt,
          });
        }
      }

      this.logger.log(
        `✅ Synchronized PostgreSQL state: ${this.users.length} users, ${this.addresses.length} addresses, ${this.orders.length} orders`
      );
    } catch (err: any) {
      this.logger.warn(`⚠️ PostgreSQL sync warning: ${err.message}`);
    }
  }

  private async seedInitialData() {
    // 1. Initial Products
    this.products = [
      {
        id: 'prod_high_class',
        name: 'HIGH CLASS',
        slug: 'high-class',
        description:
          'Meet HIGH CLASS, a refined Eau de Parfum crafted for everyday confidence, daytime meetings, campus, and effortless sophistication.',
        mrp: 1499,
        sellingPrice: 1499,
        discountPrice: undefined,
        status: 'ACTIVE',
        category: 'Everyday Eau de Parfum',
        occasion: 'College, Office, Daily Wear, Casual Outings',
        brandPersonality: 'Sophisticated, Refined, Modern, Confident',
        bottleSize: '50ml Eau de Parfum',
        isPurchasable: true,
        stock: 250,
        initialStock: 250,
        images: [
          {
            id: 'img_hc_1',
            url: '/images/products/high-class-quiet-luxury.jpg',
            altText: 'UNSULID HIGH CLASS 50ml Eau de Parfum frosted glass bottle front view',
            isPrimary: true,
          },
          {
            id: 'img_hc_2',
            url: '/images/products/inaugural-duet.jpg',
            altText: 'UNSULID HIGH CLASS and BLACK 50ml Eau de Parfum bottles side by side',
            isPrimary: false,
          },
        ],
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: 'prod_black',
        name: 'BLACK',
        slug: 'black',
        description:
          'Meet BLACK, a bold Eau de Parfum created for evening presence, celebrations, and memorable nocturnal occasions.',
        mrp: 1699,
        sellingPrice: 1699,
        discountPrice: undefined,
        status: 'ACTIVE',
        category: 'Evening Eau de Parfum',
        occasion: 'Parties, Celebrations, Nightlife, Galas',
        brandPersonality: 'Bold, Nocturnal, Confident, Presence-Driven',
        bottleSize: '50ml Eau de Parfum',
        isPurchasable: true,
        stock: 180,
        initialStock: 180,
        images: [
          {
            id: 'img_bl_1',
            url: '/images/products/black-quiet-luxury.jpg',
            altText: 'UNSULID BLACK 50ml Eau de Parfum dark glass bottle front view',
            isPrimary: true,
          },
          {
            id: 'img_bl_2',
            url: '/images/products/inaugural-duet.jpg',
            altText: 'UNSULID HIGH CLASS and BLACK 50ml Eau de Parfum bottles side by side',
            isPrimary: false,
          },
        ],
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ];

    // 2. Initial Super Admin (Always ensure unsulid@gmail.com + optional env admin)
    const primaryAdminEmail = 'unsulid@gmail.com';
    const primaryAdminPass = 'unsulid@2026';
    const envAdminEmail = (process.env.INITIAL_ADMIN_EMAIL || '').trim();
    const envAdminPass = (process.env.INITIAL_ADMIN_PASSWORD || '').trim();

    const salt = await bcrypt.genSalt(10);
    const primaryPasswordHash = await bcrypt.hash(primaryAdminPass, salt);
    const adminsList: AdminUserRecord[] = [
      {
        id: 'admin_super_1',
        email: primaryAdminEmail,
        name: process.env.INITIAL_ADMIN_NAME || 'UNSULID Super Admin',
        passwordHash: primaryPasswordHash,
        role: 'SUPER_ADMIN',
        isActive: true,
        createdAt: new Date(),
      },
    ];

    if (
      envAdminEmail &&
      envAdminPass &&
      envAdminEmail.toLowerCase() !== primaryAdminEmail.toLowerCase()
    ) {
      const envHash = await bcrypt.hash(envAdminPass, salt);
      adminsList.push({
        id: 'admin_super_env',
        email: envAdminEmail,
        name: process.env.INITIAL_ADMIN_NAME || 'UNSULID Admin',
        passwordHash: envHash,
        role: 'SUPER_ADMIN',
        isActive: true,
        createdAt: new Date(),
      });
    }

    this.adminUsers = adminsList;

    // 3. Initial Launch Coupons
    this.coupons = [
      {
        id: 'cpn_welcome10',
        code: 'WELCOME10',
        name: 'Inaugural Launch 10% Discount',
        discountType: 'PERCENTAGE',
        discountValue: 10,
        minOrderValue: 999,
        maxDiscount: 500,
        usageLimit: 1000,
        perUserLimit: 1,
        usedCount: 0,
        startDate: new Date('2026-01-01'),
        endDate: new Date('2027-12-31'),
        isActive: true,
      },
      {
        id: 'cpn_flat200',
        code: 'ROYAL200',
        name: 'Flat ₹200 Privilege Offer',
        discountType: 'FIXED',
        discountValue: 200,
        minOrderValue: 1499,
        usageLimit: 500,
        perUserLimit: 1,
        usedCount: 0,
        startDate: new Date('2026-01-01'),
        endDate: new Date('2027-12-31'),
        isActive: true,
      },
    ];

    // 4. Initial Seed Order (UNS-2026-1001) & Sample Customer for Real-Time Tracking Demo
    if (!this.users.some((u) => u.id === 'usr_rajesh')) {
      this.users.push({
        id: 'usr_rajesh',
        email: 'rajesh@unsulid.com',
        name: 'Rajesh Kumar',
        phone: '+919568845314',
        address: 'Flat 402, Royal Palms Residency, Ring Road',
        city: 'Surat',
        state: 'Gujarat',
        pinCode: '395007',
        isBlocked: false,
        createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000),
        updatedAt: new Date(),
      });
    }

    const orderCreatedAt = new Date(Date.now() - 20 * 60 * 60 * 1000);
    this.orders.push({
      id: 'ord_bfe31e2a-1e0a-4609-9ee0-8bdb3e88fc2c',
      orderNumber: 'UNS-2026-1001',
      userId: 'usr_rajesh',
      orderStatus: 'OUT_FOR_DELIVERY',
      paymentStatus: 'PENDING',
      paymentMethod: 'COD',
      customerSnapshot: {
        name: 'Rajesh Kumar',
        phone: '9568845314',
        email: 'rajesh@unsulid.com',
      },
      addressSnapshot: {
        fullName: 'Rajesh Kumar',
        phone: '9568845314',
        houseBuilding: 'Flat 402, Royal Palms Residency',
        streetLocality: 'Ring Road, Near City Center',
        city: 'Surat',
        state: 'Gujarat',
        pinCode: '395007',
        deliveryInstructions: 'Fragrance batch. Please handle with care.',
      },
      items: [
        {
          productId: 'prod_high_class',
          productName: 'HIGH CLASS',
          productSku: 'HIGH-CLASS-50ML',
          unitPrice: 1499,
          mrp: 1499,
          quantity: 1,
          subtotal: 1499,
          image: '/images/products/high-class-quiet-luxury.jpg',
        },
      ],
      subtotal: 1499,
      discountTotal: 0,
      shippingFee: 0,
      codFee: 50,
      grandTotal: 1549,
      shipment: {
        awbNumber: 'AWB848319763',
        courierName: 'Delhivery Surface',
        status: 'OUT_FOR_DELIVERY',
        pickupLocation: 'UNSULID_SURAT',
        estimatedDelivery: 'Today by 7:00 PM',
        deliveryOtp: '4821',
        deliveryAssociate: {
          name: 'Vikram Sharma',
          phone: '+91 98721 04412',
          courier: 'Delhivery Surface',
        },
        currentMilestoneIndex: 3,
        trackingEvents: [
          {
            status: 'ORDER_PLACED',
            activity: 'Order confirmed and verified at UNSULID Concierge',
            location: 'Surat, Gujarat',
            timestamp: new Date(orderCreatedAt.getTime()),
            isCompleted: true,
          },
          {
            status: 'PACKED',
            activity: 'Fragrance batch hand-packed and inspected in climate-controlled vault',
            location: 'Surat Fragrance Facility',
            timestamp: new Date(orderCreatedAt.getTime() + 15 * 60 * 1000),
            isCompleted: true,
          },
          {
            status: 'AWB_GENERATED',
            activity: 'Airway bill AWB848319763 generated with Delhivery Surface',
            location: 'Surat Logistics Hub',
            timestamp: new Date(orderCreatedAt.getTime() + 30 * 60 * 1000),
            isCompleted: true,
          },
          {
            status: 'SHIPPED',
            activity: 'Dispatched from Surat Logistics Hub via line-haul express to Surat Delivery Center',
            location: 'Surat Express Line-Haul Terminal, Gujarat',
            timestamp: new Date(orderCreatedAt.getTime() + 2 * 60 * 60 * 1000),
            isCompleted: true,
          },
          {
            status: 'IN_TRANSIT',
            activity: 'Arrived at National Transit Transshipment Hub & automated sorting complete',
            location: 'Regional Hub, Western Logistics Corridor',
            timestamp: new Date(orderCreatedAt.getTime() + 6 * 60 * 60 * 1000),
            isCompleted: true,
          },
          {
            status: 'REACHED_CITY',
            activity: 'Package received at destination city delivery center (395007)',
            location: 'Surat Logistics Hub, Gujarat',
            timestamp: new Date(orderCreatedAt.getTime() + 14 * 60 * 60 * 1000),
            isCompleted: true,
          },
          {
            status: 'OUT_FOR_DELIVERY',
            activity: 'Out for delivery! Courier delivery executive (Vikram Sharma) has departed with your package',
            location: 'Surat Delivery Center — Delivering to Rajesh Kumar',
            timestamp: new Date(Date.now() - 35 * 60 * 1000),
            isCompleted: true,
            isActive: true,
          },
        ],
      },
      createdAt: orderCreatedAt,
      updatedAt: new Date(),
    });

    this.logger.log(
      `✨ Seeded default store data (2 Products, 2 Admin Users, 2 Coupons, Default Settings).`
    );
  }

  // Helper method to log admin actions
  logAdminAction(
    adminEmail: string,
    action: string,
    entityType: string,
    entityId: string,
    previousValue?: any,
    newValue?: any,
    ipAddress?: string
  ) {
    const log: AuditLogRecord = {
      id: 'audit_' + Math.random().toString(36).substring(2, 10),
      adminEmail,
      action,
      entityType,
      entityId,
      previousValue,
      newValue,
      ipAddress,
      createdAt: new Date(),
    };
    this.auditLogs.unshift(log);
    this.logger.log(`[AUDIT] ${adminEmail} performed ${action} on ${entityType}#${entityId}`);
    return log;
  }

  public readonly orderEvents$ = new Subject<OrderAlertPayload>();

  formatOrderAlert(o: OrderRecord): OrderAlertPayload {
    const items = Array.isArray(o.items) ? o.items : [];
    const itemsCount = items.reduce((sum, i) => sum + (i.quantity || 1), 0);
    const itemsSummary =
      items
        .slice(0, 3)
        .map((i) => `${i.productName} × ${i.quantity || 1}`)
        .join(', ') + (items.length > 3 ? ` +${items.length - 3} more` : '');

    return {
      id: o.id,
      orderNumber: o.orderNumber,
      customerName: o.customerSnapshot?.name || o.addressSnapshot?.fullName || 'Anonymous',
      customerPhone: o.customerSnapshot?.phone || o.addressSnapshot?.phone,
      city: o.addressSnapshot?.city,
      state: o.addressSnapshot?.state,
      orderStatus: o.orderStatus,
      paymentStatus: o.paymentStatus,
      paymentMethod: o.paymentMethod,
      grandTotal: o.grandTotal,
      itemsCount,
      itemsSummary: itemsSummary || 'UNSULID Eau de Parfum',
      createdAt: o.createdAt,
    };
  }

  emitNewOrder(o: OrderRecord) {
    this.orderEvents$.next(this.formatOrderAlert(o));
  }
}
