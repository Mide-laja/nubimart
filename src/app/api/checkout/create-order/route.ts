import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db/prisma';
import { getActiveUserFromSession } from '@/lib/auth/session';
import { enforceRateLimit } from '@/lib/security/rate-limit';
import { generateOrderNumber, generateTrackingNumber } from '@/lib/utils/formatters';
import { z } from 'zod';

const createOrderSchema = z.object({
  items: z.array(
    z.object({
      productId: z.string().min(1),
      variantId: z.string().optional(),
      quantity: z.number().int().positive().max(100),
    })
  ).min(1, 'Cart cannot be empty'),
  shippingAddress: z.object({
    fullName: z.string().min(2),
    phone: z.string().min(6),
    street: z.string().min(3),
    apartment: z.string().optional(),
    city: z.string().min(2),
    state: z.string().min(2),
    postalCode: z.string().min(2),
    countryCode: z.string().length(2),
  }),
  paymentMethod: z.enum(['TEST_GATEWAY', 'PAYSTACK', 'FLUTTERWAVE', 'STRIPE']),
  couponCode: z.string().optional(),
});

export async function POST(req: Request) {
  try {
    const rateLimited = enforceRateLimit(req, 'checkout_create_order', 15, 10 * 60 * 1000);
    if (rateLimited) return rateLimited;

    const auth = await getActiveUserFromSession();
    if (!auth.ok) {
      return NextResponse.json(
        { error: auth.status === 401 ? 'Please sign in to complete checkout.' : auth.error },
        { status: auth.status }
      );
    }

    const userId = auth.user.id;
    const body = await req.json();

    const validation = createOrderSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        { error: 'Invalid checkout request data', details: validation.error.format() },
        { status: 400 }
      );
    }

    const { items, shippingAddress, paymentMethod, couponCode } = validation.data;

    // Live payment provider SDK/webhook verification is not yet configured;
    // block unverified live gateways so real payment is never falsely simulated.
    if (paymentMethod !== 'TEST_GATEWAY') {
      return NextResponse.json(
        {
          error: `${paymentMethod} live payment processing is not enabled yet. Please select NUBIMART Escrow Sandbox (Test Mode).`,
        },
        { status: 400 }
      );
    }

    // 1. Recalculate and verify ALL items from approved products in VERIFIED active stores
    const uniqueProductIds = Array.from(new Set(items.map((i) => i.productId)));
    const dbProducts = await prisma.product.findMany({
      where: {
        id: { in: uniqueProductIds },
        status: 'APPROVED',
        store: {
          isActive: true,
          sellerProfile: {
            verificationStatus: 'VERIFIED',
            user: { status: 'ACTIVE' },
          },
        },
      },
      include: {
        store: true,
        variants: true,
        inventories: true,
      },
    });

    if (dbProducts.length !== uniqueProductIds.length) {
      return NextResponse.json(
        { error: 'One or more items in your cart belong to inactive stores or are no longer available.' },
        { status: 400 }
      );
    }

    // Group items by vendor storeId for multi-vendor order splitting
    const itemsByStore: Record<
      string,
      {
        storeId: string;
        storeName: string;
        items: {
          productId: string;
          variantId?: string;
          productName: string;
          sku: string;
          unitPrice: number;
          quantity: number;
          totalPrice: number;
        }[];
        storeSubtotal: number;
      }
    > = {};

    let verifiedSubtotal = 0;

    for (const item of items) {
      const prod = dbProducts.find((p) => p.id === item.productId)!;
      let unitPrice = prod.salePrice || prod.basePrice;
      let sku = prod.sku;

      if (item.variantId) {
        const variant = prod.variants.find((v) => v.id === item.variantId);
        if (!variant) {
          return NextResponse.json(
            { error: `Invalid product option selected for ${prod.name}.` },
            { status: 400 }
          );
        }
        unitPrice += variant.priceAdjustment;
        sku = variant.sku;
      }

      const itemTotalPrice = unitPrice * item.quantity;
      verifiedSubtotal += itemTotalPrice;

      if (!itemsByStore[prod.storeId]) {
        itemsByStore[prod.storeId] = {
          storeId: prod.storeId,
          storeName: prod.store.name,
          items: [],
          storeSubtotal: 0,
        };
      }

      itemsByStore[prod.storeId].items.push({
        productId: prod.id,
        variantId: item.variantId,
        productName: prod.name,
        sku,
        unitPrice,
        quantity: item.quantity,
        totalPrice: itemTotalPrice,
      });

      itemsByStore[prod.storeId].storeSubtotal += itemTotalPrice;
    }

    // 2. Validate coupon on server (expiry, active state, usage limit, minimum spend)
    let discountTotal = 0;
    let validCouponId: string | null = null;
    if (couponCode && couponCode.trim()) {
      const now = new Date();
      const coupon = await prisma.coupon.findUnique({
        where: { code: couponCode.trim().toUpperCase() },
      });
      if (
        coupon &&
        coupon.isActive &&
        coupon.validFrom <= now &&
        coupon.validUntil >= now &&
        coupon.usedCount < coupon.usageLimit &&
        verifiedSubtotal >= coupon.minOrderAmount
      ) {
        validCouponId = coupon.id;
        if (coupon.discountType === 'PERCENTAGE') {
          discountTotal = (verifiedSubtotal * coupon.discountValue) / 100;
        } else {
          discountTotal = Math.min(verifiedSubtotal, coupon.discountValue);
        }
      }
    }

    // 3. Multi-vendor shipping ($15 per seller; free if total > $150)
    const storeCount = Object.keys(itemsByStore).length;
    const shippingTotal = verifiedSubtotal > 150 ? 0 : storeCount * 15;
    const taxTotal = (verifiedSubtotal - discountTotal) * 0.08;
    const grandTotal = Math.max(0, verifiedSubtotal - discountTotal + shippingTotal + taxTotal);

    const orderNumber = generateOrderNumber();

    // 4. ATOMIC DATABASE TRANSACTION: Create Master Order + Split Sub-Orders + Sandbox Payment Record
    const createdOrder = await prisma.$transaction(async (tx) => {
      if (validCouponId) {
        await tx.coupon.update({
          where: { id: validCouponId },
          data: { usedCount: { increment: 1 } },
        });
      }

      const newOrder = await tx.order.create({
        data: {
          orderNumber,
          userId,
          subtotal: verifiedSubtotal,
          discountTotal,
          shippingTotal,
          taxTotal,
          grandTotal,
          currencyCode: 'USD',
          exchangeRateToBase: 1.0,
          status: 'SANDBOX_TEST',
          shippingAddress: JSON.stringify(shippingAddress),
        },
      });

      for (const group of Object.values(itemsByStore)) {
        const storeShippingFee = shippingTotal > 0 ? shippingTotal / storeCount : 0;
        const commissionRate = 0.1;
        const commissionAmount = group.storeSubtotal * commissionRate;
        const sellerEarnings = group.storeSubtotal - commissionAmount;

        const fulfillmentOrder = await tx.fulfillmentOrder.create({
          data: {
            orderId: newOrder.id,
            storeId: group.storeId,
            subtotal: group.storeSubtotal,
            shippingFee: storeShippingFee,
            commissionRate,
            commissionAmount,
            sellerEarnings,
            fulfillmentStatus: 'CONFIRMED',
            shippingMethod: 'DHL Express Worldwide',
          },
        });

        for (const item of group.items) {
          await tx.orderItem.create({
            data: {
              orderId: newOrder.id,
              fulfillmentOrderId: fulfillmentOrder.id,
              productId: item.productId,
              variantId: item.variantId || null,
              productName: item.productName,
              sku: item.sku,
              unitPrice: item.unitPrice,
              quantity: item.quantity,
              totalPrice: item.totalPrice,
            },
          });
        }

        const trackingNumber = generateTrackingNumber('DHL');
        const shipment = await tx.shipment.create({
          data: {
            fulfillmentOrderId: fulfillmentOrder.id,
            carrier: 'DHL',
            trackingNumber,
            status: 'MANIFESTED',
            estimatedDelivery: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000),
          },
        });

        await tx.trackingEvent.create({
          data: {
            shipmentId: shipment.id,
            status: 'MANIFESTED',
            location: `${shippingAddress.city}, ${shippingAddress.countryCode}`,
            description: `Sandbox order recorded and fulfillment manifest dispatched to ${group.storeName}.`,
          },
        });
      }

      const providerReference = `sandbox_${Date.now()}_${Math.floor(Math.random() * 10000)}`;
      await tx.payment.create({
        data: {
          orderId: newOrder.id,
          paymentMethod: 'TEST_GATEWAY',
          providerReference,
          amount: grandTotal,
          currencyCode: 'USD',
          status: 'TEST_AUTHORIZED',
          rawResponseJson: JSON.stringify({
            mode: 'SANDBOX_TEST',
            simulated: true,
            note: 'No real funds processed or settled',
          }),
          paidAt: new Date(),
        },
      });

      return newOrder;
    });

    return NextResponse.json({
      success: true,
      orderNumber: createdOrder.orderNumber,
      orderId: createdOrder.id,
      grandTotal: createdOrder.grandTotal,
      paymentMode: 'SANDBOX_TEST',
    });
  } catch (error) {
    console.error('Checkout error:', error);
    return NextResponse.json(
      { error: 'An unexpected error occurred while processing your order.' },
      { status: 500 }
    );
  }
}
