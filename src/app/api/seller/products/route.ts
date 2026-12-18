import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db/prisma';
import { requireVerifiedSeller } from '@/lib/auth/session';
import { slugify } from '@/lib/utils/formatters';
import { z } from 'zod';

const createProductSchema = z.object({
  name: z.string().min(3),
  categoryId: z.string().min(1),
  summary: z.string().optional(),
  description: z.string().min(10),
  brand: z.string().optional(),
  basePrice: z.number().positive(),
  salePrice: z.number().positive().optional(),
  sku: z.string().min(3),
  stockQuantity: z.number().int().nonnegative(),
  imageUrl: z.string().url(),
});

export async function POST(req: Request) {
  try {
    const auth = await requireVerifiedSeller();
    if (!auth.ok) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    const seller = auth.user.sellerProfile!;
    const store = seller.store!;

    const body = await req.json();
    const result = createProductSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: 'Invalid product details', details: result.error.format() },
        { status: 400 }
      );
    }

    const data = result.data;
    if (data.salePrice !== undefined && data.salePrice >= data.basePrice) {
      return NextResponse.json(
        { error: 'Sale price must be lower than the base price.' },
        { status: 400 }
      );
    }

    const category = await prisma.category.findUnique({
      where: { id: data.categoryId },
      select: { id: true },
    });
    if (!category) {
      return NextResponse.json({ error: 'Selected category does not exist.' }, { status: 400 });
    }

    const baseSlug = slugify(data.name);
    const slug = `${baseSlug}-${Math.floor(1000 + Math.random() * 9000)}`;

    const warehouse = await prisma.warehouse.findFirst();

    const product = await prisma.product.create({
      data: {
        storeId: store.id,
        categoryId: category.id,
        name: data.name,
        slug,
        summary: data.summary,
        description: data.description,
        brand: data.brand,
        basePrice: data.basePrice,
        salePrice: data.salePrice || null,
        sku: data.sku.toUpperCase(),
        status: 'APPROVED',
        images: {
          create: {
            url: data.imageUrl,
            altText: data.name,
            isPrimary: true,
            sortOrder: 0,
          },
        },
        inventories: warehouse
          ? {
              create: {
                warehouseId: warehouse.id,
                quantity: data.stockQuantity,
                lowStockThreshold: 5,
              },
            }
          : undefined,
      },
    });

    return NextResponse.json({ success: true, product });
  } catch (error: any) {
    console.error('Create product error:', error);
    if (error.code === 'P2002') {
      return NextResponse.json(
        { error: 'A product with this SKU or slug already exists. Please choose a unique SKU.' },
        { status: 409 }
      );
    }
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
