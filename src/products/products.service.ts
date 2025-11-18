import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ProductsService {
  constructor(private prisma: PrismaService) {}

  async list(type?: 'EAU' | 'JUS') {
    return this.prisma.products.findMany({
      where: { is_active: true, ...(type ? { type } : {}) }, // ⬅️ boolean, pas 1
      orderBy: { created_at: 'desc' },
      select: { id: true, slug: true, name: true, type: true, base_price: true, currency: true, cover_id: true },
    });
  }

  async variants(productId: number) {
    return this.prisma.product_variants.findMany({
      where: { product_id: BigInt(productId) }, // ⬅️ BIGINT → bigint
      orderBy: { sort_order: 'asc' },
    });
  }
}