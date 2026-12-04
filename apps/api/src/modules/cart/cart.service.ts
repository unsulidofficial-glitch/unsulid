import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { DbStoreService, CartRecord, ProductRecord } from '@/database/db-store.service';
import { CouponsService } from '@/modules/coupons/coupons.service';
import * as crypto from 'crypto';

const DUET_BUNDLE_SLUGS = new Set(['the-inaugural-duet', 'duo-set', 'bundle_inaugural_duet']);
const DUET_BUNDLE_PRICE = 2599;

@Injectable()
export class CartService {
  constructor(
    private readonly store: DbStoreService,
    private readonly couponsService: CouponsService
  ) {}

  private expandBundleItems(
    items: { productId: string; quantity: number }[],
  ): { product: ProductRecord; quantity: number }[] {
    const qtyByProductId = new Map<string, { product: ProductRecord; quantity: number }>();

    const addResolved = (product: ProductRecord, qty: number) => {
      const existing = qtyByProductId.get(product.id);
      if (existing) {
        existing.quantity += qty;
      } else {
        qtyByProductId.set(product.id, { product, quantity: qty });
      }
    };

    for (const item of items) {
      const qty = Math.max(1, Math.floor(Number(item.quantity) || 1));
      const rawKey = (item.productId || '').trim().toLowerCase();

      if (DUET_BUNDLE_SLUGS.has(rawKey)) {
        const highClass = this.store.products.find(
          (p) => p.slug === 'high-class' && p.status === 'ACTIVE' && p.isPurchasable,
        );
        const black = this.store.products.find(
          (p) => p.slug === 'black' && p.status === 'ACTIVE' && p.isPurchasable,
        );
        if (!highClass || !black) {
          throw new BadRequestException('The Inaugural Duet components are currently unavailable');
        }
        addResolved(highClass, qty);
        addResolved(black, qty);
        continue;
      }

      const product = this.store.products.find(
        (p) =>
          p.id.toLowerCase() === rawKey || p.slug.toLowerCase() === rawKey,
      );
      if (!product || product.status !== 'ACTIVE' || !product.isPurchasable) {
        throw new BadRequestException(`Product '${item.productId}' is not available`);
      }
      addResolved(product, qty);
    }

    return Array.from(qtyByProductId.values());
  }

  async getOrCreateCart(userId?: string, sessionToken?: string): Promise<CartRecord> {
    let cart: CartRecord | undefined;

    if (userId) {
      cart = this.store.carts.find((c) => c.userId === userId);
      if (!cart) {
        cart = {
          id: 'cart_' + crypto.randomUUID(),
          userId,
          items: [],
          updatedAt: new Date(),
        };
        this.store.carts.push(cart);
      }
      return cart;
    }

    if (sessionToken) {
      cart = this.store.carts.find((c) => c.sessionToken === sessionToken);
      if (!cart) {
        cart = {
          id: 'cart_' + crypto.randomUUID(),
          sessionToken,
          items: [],
          updatedAt: new Date(),
        };
        this.store.carts.push(cart);
      }
      return cart;
    }

    cart = {
      id: 'cart_' + crypto.randomUUID(),
      sessionToken: 'gst_' + crypto.randomBytes(16).toString('hex'),
      items: [],
      updatedAt: new Date(),
    };
    this.store.carts.push(cart);
    return cart;
  }

  async addItem(userId?: string, sessionToken?: string, productId?: string, quantity: number = 1) {
    if (!productId) {
      throw new BadRequestException('Product ID is required');
    }

    const expanded = this.expandBundleItems([{ productId, quantity }]);
    const cart = await this.getOrCreateCart(userId, sessionToken);

    for (const { product, quantity: addQty } of expanded) {
      const existingIndex = cart.items.findIndex((i) => i.productId === product.id);
      const nextQty = (existingIndex > -1 ? cart.items[existingIndex].quantity : 0) + addQty;
      if (product.stock < nextQty) {
        throw new BadRequestException(`Only ${product.stock} units available in stock for ${product.name}`);
      }
    }

    for (const { product, quantity: addQty } of expanded) {
      const existingIndex = cart.items.findIndex((i) => i.productId === product.id);
      if (existingIndex > -1) {
        cart.items[existingIndex].quantity += addQty;
      } else {
        cart.items.push({ productId: product.id, quantity: addQty });
      }
    }

    cart.updatedAt = new Date();
    return this.formatCart(cart);
  }

  async updateItemQuantity(
    userId?: string,
    sessionToken?: string,
    productId?: string,
    quantity: number = 1
  ) {
    const product = this.store.products.find((p) => p.id === productId || p.slug === productId);
    if (!product) {
      throw new NotFoundException('Product not found');
    }

    const cart = await this.getOrCreateCart(userId, sessionToken);
    if (quantity <= 0) {
      cart.items = cart.items.filter((i) => i.productId !== product.id);
    } else {
      if (product.stock < quantity) {
        throw new BadRequestException(`Only ${product.stock} units available in stock`);
      }
      const existing = cart.items.find((i) => i.productId === product.id);
      if (existing) {
        existing.quantity = quantity;
      } else {
        cart.items.push({ productId: product.id, quantity });
      }
    }

    cart.updatedAt = new Date();
    return this.formatCart(cart);
  }

  async removeItem(userId?: string, sessionToken?: string, productId?: string) {
    const cart = await this.getOrCreateCart(userId, sessionToken);
    const product = this.store.products.find((p) => p.id === productId || p.slug === productId);
    const targetId = product ? product.id : productId;

    cart.items = cart.items.filter((i) => i.productId !== targetId);
    cart.updatedAt = new Date();
    return this.formatCart(cart);
  }

  async mergeCart(userId: string, guestItems: { productId: string; quantity: number }[]) {
    const userCart = await this.getOrCreateCart(userId);

    for (const gItem of guestItems) {
      let expanded: { product: ProductRecord; quantity: number }[] = [];
      try {
        expanded = this.expandBundleItems([gItem]);
      } catch {
        continue;
      }

      for (const { product, quantity } of expanded) {
        const existing = userCart.items.find((i) => i.productId === product.id);
        if (existing) {
          existing.quantity = Math.min(existing.quantity + quantity, product.stock);
        } else {
          userCart.items.push({
            productId: product.id,
            quantity: Math.min(quantity, product.stock),
          });
        }
      }
    }

    userCart.updatedAt = new Date();
    return this.formatCart(userCart);
  }

  async clearCart(userId?: string, sessionToken?: string) {
    const cart = await this.getOrCreateCart(userId, sessionToken);
    cart.items = [];
    cart.updatedAt = new Date();
  }

  // Authoritative Backend Price & Total Calculation
  async calculateTotals(
    items: { productId: string; quantity: number }[],
    paymentMethod: 'PREPAID' | 'COD' = 'PREPAID',
    couponCode?: string,
    pinCode?: string,
    userId?: string
  ) {
    const resolvedItems = this.expandBundleItems(items);
    let rawSubtotal = 0;
    let totalBottles = 0;
    let highClassQty = 0;
    let highClassUnitPrice = 0;
    let blackQty = 0;
    let blackUnitPrice = 0;
    const detailedItems: any[] = [];

    for (const { product, quantity } of resolvedItems) {
      if (product.stock < quantity) {
        throw new BadRequestException(
          `Insufficient stock for ${product.name}. Available: ${product.stock}`
        );
      }

      // Backend authoritative price: sellingPrice (or discountPrice if lower)
      const unitPrice =
        product.discountPrice && product.discountPrice < product.sellingPrice
          ? product.discountPrice
          : product.sellingPrice;

      const itemTotal = unitPrice * quantity;
      rawSubtotal += itemTotal;
      totalBottles += quantity;

      if (product.slug === 'high-class') {
        highClassQty += quantity;
        highClassUnitPrice = unitPrice;
      } else if (product.slug === 'black') {
        blackQty += quantity;
        blackUnitPrice = unitPrice;
      }

      detailedItems.push({
        productId: product.id,
        slug: product.slug,
        name: product.name,
        mrp: product.mrp,
        unitPrice,
        quantity,
        subtotal: itemTotal,
        image: product.images[0]?.url || '',
        bottleSize: product.bottleSize,
      });
    }

    // Automatically apply The Inaugural Duet bundle pricing (₹2,599 per matched pair of HIGH CLASS + BLACK)
    const duetPairs = Math.min(highClassQty, blackQty);
    const duetDiscount =
      duetPairs > 0 && highClassUnitPrice > 0 && blackUnitPrice > 0
        ? Math.max(0, duetPairs * (highClassUnitPrice + blackUnitPrice - DUET_BUNDLE_PRICE))
        : 0;
    const subtotal = Math.max(0, rawSubtotal - duetDiscount);

    // Shipping fee rules from database settings
    const settings = this.store.settings;
    let shippingFee = 0;
    if (subtotal < settings.freeShippingThreshold && subtotal > 0) {
      shippingFee = settings.standardShippingFee;
    }

    // COD handling fee rules
    let codFee = 0;
    let isCodAvailable = settings.codEnabled;

    if (paymentMethod === 'COD') {
      if (!settings.codEnabled) {
        throw new BadRequestException('Cash on Delivery is currently disabled.');
      }
      if (settings.restrictedPinCodes.includes(pinCode || '')) {
        throw new BadRequestException(
          `Cash on Delivery is not available for PIN code ${pinCode}. Please choose Prepaid.`
        );
      }
      if (subtotal < settings.minCodOrderValue) {
        throw new BadRequestException(
          `Minimum order value for COD is ₹${settings.minCodOrderValue}. Current subtotal is ₹${subtotal}.`
        );
      }
      if (subtotal > settings.maxCodOrderValue) {
        throw new BadRequestException(
          `Maximum order value for COD is ₹${settings.maxCodOrderValue}. Please choose Prepaid.`
        );
      }
      codFee = settings.codHandlingFee;
    }

    // Coupon discount calculation
    let discountTotal = 0;
    let couponDetails: any = null;

    if (couponCode && couponCode.trim()) {
      try {
        const couponResult = await this.couponsService.validateAndCalculateDiscount(
          couponCode,
          subtotal,
          userId
        );
        if (couponResult.isValid) {
          discountTotal = couponResult.discount;
          couponDetails = couponResult;
        }
      } catch (err: any) {
        throw new BadRequestException(err.message || 'Invalid coupon code');
      }
    }

    const grandTotal = Math.max(0, subtotal + shippingFee + codFee - discountTotal);

    return {
      items: detailedItems,
      rawSubtotal,
      duetPairs,
      duetDiscount,
      subtotal,
      totalBottles,
      shippingFee,
      freeShippingThreshold: settings.freeShippingThreshold,
      amountNeededForFreeShipping: Math.max(0, settings.freeShippingThreshold - subtotal),
      codFee,
      isCodAvailable,
      discountTotal,
      couponDetails,
      grandTotal,
      currency: 'INR',
    };
  }

  private async formatCart(cart: CartRecord) {
    const calc = await this.calculateTotals(cart.items);
    return {
      id: cart.id,
      sessionToken: cart.sessionToken,
      ...calc,
    };
  }
}

