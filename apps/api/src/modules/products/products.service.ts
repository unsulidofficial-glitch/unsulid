import { Injectable, NotFoundException } from '@nestjs/common';
import { DbStoreService, ProductRecord } from '@/database/db-store.service';

@Injectable()
export class ProductsService {
  constructor(private readonly store: DbStoreService) {}

  async findAll(): Promise<ProductRecord[]> {
    return this.store.products.filter((p) => p.status === 'ACTIVE');
  }

  async findBySlug(slug: string): Promise<ProductRecord> {
    const product = this.store.products.find(
      (p) => p.slug.toLowerCase() === slug.toLowerCase() && p.status === 'ACTIVE'
    );
    if (!product) {
      throw new NotFoundException(`Product '${slug}' not found`);
    }
    return product;
  }

  async findById(id: string): Promise<ProductRecord> {
    const product = this.store.products.find((p) => p.id === id);
    if (!product) {
      throw new NotFoundException(`Product not found`);
    }
    return product;
  }

  async validateStock(productId: string, requestedQty: number): Promise<boolean> {
    const product = await this.findById(productId);
    if (!product.isPurchasable || product.status !== 'ACTIVE') {
      return false;
    }
    return product.stock >= requestedQty;
  }

  async getMilestone() {
    const excludedStatuses = new Set(['CANCELLED', 'FAILED', 'REFUNDED', 'REFUND_INITIATED']);
    const soldBottles = this.store.orders
      .filter((o) => !excludedStatuses.has(o.orderStatus))
      .reduce(
        (total, order) =>
          total + order.items.reduce((itemSum, item) => itemSum + (Number(item.quantity) || 0), 0),
        0
      );

    const targetBottles = 4000;
    const percent = Math.min(100, Number(((soldBottles / targetBottles) * 100).toFixed(2)));
    return {
      soldBottles,
      targetBottles,
      percent,
      remainingBottles: Math.max(0, targetBottles - soldBottles),
      unlocked: soldBottles >= targetBottles,
    };
  }
}

