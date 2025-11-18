import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { NotifierService } from '../common/notifier.service';

// Types alignés sur l'introspection Prisma (BIGINT → bigint, DECIMAL → Decimal|null)
type ProductLite = {
  id: bigint;
  name: string;
  base_price: any | null; // Prisma.Decimal, on convertira avec Number()
  currency?: string | null;
};

type VariantLite = {
  id: bigint;
  product_id: bigint;
  label?: string | null;
  extra_price: any | null; // Prisma.Decimal
};

@Injectable()
export class OrdersService {
  private readonly WA_NUMBER = process.env.WHATSAPP_ORDER_NUMBER || '+221773396340';
  private readonly EMAIL_TO = process.env.EMAIL_TO_COMMANDES || 'commandes@baolagroservices.com';

  constructor(private prisma: PrismaService, private notify: NotifierService) {}

  async create(dto: CreateOrderDto) {
    if (!dto.items?.length) throw new BadRequestException('Items required');

    // IDs envoyés par le front en number → convertir en bigint pour Prisma
    const productIds = [...new Set(dto.items.map((i) => i.productId))];
    const variantIds = [...new Set(dto.items.map((i) => i.variantId).filter(Boolean))] as number[];

    const productIdsBig = productIds.map((id) => BigInt(id));
    const variantIdsBig = variantIds.map((id) => BigInt(id));

    // is_active est un boolean côté Prisma → utiliser true/false
    const products = (await this.prisma.products.findMany({
      where: { id: { in: productIdsBig }, type: dto.type, is_active: true },
      select: { id: true, name: true, base_price: true, currency: true },
    })) as ProductLite[];

    const variants = variantIdsBig.length
      ? ((await this.prisma.product_variants.findMany({
          where: { id: { in: variantIdsBig } },
          select: { id: true, product_id: true, label: true, extra_price: true },
        })) as VariantLite[])
      : ([] as VariantLite[]);

    const productMap = new Map<bigint, ProductLite>(products.map((p) => [p.id, p]));
    const variantMap = new Map<bigint, VariantLite>(variants.map((v) => [v.id, v]));

    let subtotal = 0;
    const itemsData = dto.items.map((i) => {
      const p = productMap.get(BigInt(i.productId));
      if (!p) throw new BadRequestException(`Invalid product ${i.productId} for type ${dto.type}`);

      const v = i.variantId ? variantMap.get(BigInt(i.variantId)) : null;
      if (i.variantId && (!v || v.product_id !== p.id)) {
        throw new BadRequestException(`Variant ${i.variantId} not linked to product ${p.id.toString()}`);
      }

      // DECIMAL → Number() pour le calcul
      const unit = Number(p.base_price ?? 0) + Number(v?.extra_price ?? 0);
      const line = unit * i.quantity;
      subtotal += line;

      return {
        product_id: p.id,              // bigint
        variant_id: v?.id ?? null,     // bigint | null
        quantity: i.quantity,
        unit_price: unit,              // number
        line_total: line,              // number
      };
    });

    // Upsert customer (clé = phone)
    const customer = await this.prisma.customers.upsert({
      where: { phone: dto.phone },
      update: {
        full_name: dto.full_name,
        // si tu veux aussi rafraîchir l'adresse par défaut quand elle change :
        ...(dto.address_text ? { default_address: dto.address_text } : {}),
      },
      create: {
        full_name: dto.full_name,
        phone: dto.phone,
        default_address: dto.address_text || null, // ⬅️ string ou null, PAS un objet
      },
    });

    const delivery_fee = 0;
    const total = subtotal + delivery_fee;

    const order = await this.prisma.orders.create({
      data: {
        type: dto.type,
        customer_id: customer.id, // bigint (introspecté)
        status: 'PENDING',
        channel: dto.channel,
        notes: dto.notes ?? null,
        subtotal,
        delivery_fee,
        total,
        order_items: { createMany: { data: itemsData } },
        delivery_locations: {
          create: {
            address_text: dto.address_text,
            lat: dto.lat ?? null,
            lng: dto.lng ?? null,
            maps_link:
              dto.lat != null && dto.lng != null
                ? `https://maps.google.com/?q=${dto.lat},${dto.lng}`
                : null,
          },
        },
      },
      include: { order_items: true, delivery_locations: true },
    });

    // Message WhatsApp + email (stub)
    const lines = itemsData
      .map((i) => {
        const p = productMap.get(i.product_id)!;
        const v = i.variant_id ? variantMap.get(i.variant_id)! : null;
        const label = v ? `${p.name} — ${v.label ?? ''}` : p.name;
        return `• ${label} x${i.quantity} = ${i.line_total} ${p.currency || 'XOF'}`;
      })
      .join('\n');

    const maps = order.delivery_locations?.maps_link
      ? `\n📍 Lien Maps: ${order.delivery_locations.maps_link}`
      : '';
    const msg = [
      `🧾 Nouvelle commande ${dto.type} (${order.id})`,
      `👤 ${customer.full_name} (${customer.phone})`,
      `📦 Articles:\n${lines}`,
      `💰 Total: ${total} XOF`,
      `🏠 Adresse: ${dto.address_text}${maps}`,
    ].join('\n');

    const waLink = this.notify.buildWhatsappLink(msg, this.WA_NUMBER);
    await this.notify.sendEmail(
      this.EMAIL_TO,
      `[Commande] ${dto.type} #${order.id}`,
      msg.replace(/\n/g, '<br>')
    );

    return { id: order.id, total, waLink, status: order.status };
  }

  async list(params: { status?: string; type?: 'EAU' | 'JUS'; page?: number; limit?: number }) {
    const { status, type, page = 1, limit = 20 } = params;
    const where: any = { ...(status ? { status } : {}), ...(type ? { type } : {}) };
    const [data, total] = await this.prisma.$transaction([
      this.prisma.orders.findMany({
        where,
        orderBy: { created_at: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
        include: { delivery_locations: true, order_items: true, customers: true },
      }),
      this.prisma.orders.count({ where }),
    ]);
    return { data, page, limit, total };
  }
}