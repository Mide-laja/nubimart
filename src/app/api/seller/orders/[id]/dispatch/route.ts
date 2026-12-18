import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db/prisma';
import { getActiveUserFromSession } from '@/lib/auth/session';
import { generateTrackingNumber } from '@/lib/utils/formatters';

export async function POST(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const auth = await getActiveUserFromSession();
    if (!auth.ok) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    const user = auth.user;
    if (user.role !== 'SELLER' && user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized: Seller account required' }, { status: 403 });
    }

    if (
      user.role !== 'ADMIN' &&
      (!user.sellerProfile ||
        user.sellerProfile.verificationStatus !== 'VERIFIED' ||
        !user.sellerProfile.store?.isActive)
    ) {
      return NextResponse.json(
        { error: 'Seller account must be VERIFIED and active before dispatching orders.' },
        { status: 403 }
      );
    }

    const { id } = params;

    const fulfillmentOrder = await prisma.fulfillmentOrder.findUnique({
      where: { id },
      include: {
        store: { include: { sellerProfile: true } },
        order: { include: { payments: true } },
        shipment: true,
      },
    });

    if (!fulfillmentOrder) {
      return NextResponse.json({ error: 'Fulfillment order not found' }, { status: 404 });
    }

    // Role-based authorization: Verify this fulfillment order belongs to this seller!
    if (user.role !== 'ADMIN' && fulfillmentOrder.store.sellerProfile.userId !== user.id) {
      return NextResponse.json({ error: 'Forbidden: You cannot modify another merchant’s order.' }, { status: 403 });
    }

    const hasValidPayment = fulfillmentOrder.order.payments.some(
      (p) => p.status === 'SUCCESSFUL' || p.status === 'TEST_AUTHORIZED'
    );
    if (!hasValidPayment) {
      return NextResponse.json(
        { error: 'Order payment has not been authorized yet.' },
        { status: 400 }
      );
    }

    // Update fulfillment status to SHIPPED
    const updated = await prisma.fulfillmentOrder.update({
      where: { id },
      data: {
        fulfillmentStatus: 'SHIPPED',
      },
    });

    // Update or create shipment
    if (fulfillmentOrder.shipment) {
      await prisma.shipment.update({
        where: { id: fulfillmentOrder.shipment.id },
        data: { status: 'IN_TRANSIT' },
      });

      await prisma.trackingEvent.create({
        data: {
          shipmentId: fulfillmentOrder.shipment.id,
          status: 'IN_TRANSIT',
          location: 'Origin Fulfilment Hub',
          description: 'Package picked up by courier service and scanned into express sorting network.',
        },
      });
    } else {
      const trackingNumber = generateTrackingNumber('DHL');
      const shipment = await prisma.shipment.create({
        data: {
          fulfillmentOrderId: id,
          carrier: 'DHL',
          trackingNumber,
          status: 'IN_TRANSIT',
          estimatedDelivery: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
        },
      });

      await prisma.trackingEvent.create({
        data: {
          shipmentId: shipment.id,
          status: 'IN_TRANSIT',
          location: 'Origin Fulfilment Hub',
          description: 'Package picked up by courier service and scanned into express sorting network.',
        },
      });
    }

    return NextResponse.json({ success: true, fulfillmentOrder: updated });
  } catch (error) {
    console.error('Dispatch error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
