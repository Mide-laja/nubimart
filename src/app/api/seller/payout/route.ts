import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db/prisma';
import { requireVerifiedSeller } from '@/lib/auth/session';
import { z } from 'zod';

const payoutSchema = z.object({
  amount: z.number().positive('Withdrawal amount must be greater than zero'),
});

export async function POST(req: Request) {
  try {
    const auth = await requireVerifiedSeller();
    if (!auth.ok) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    const seller = auth.user.sellerProfile!;

    const body = await req.json();
    const result = payoutSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: 'Invalid payout amount', details: result.error.format() },
        { status: 400 }
      );
    }

    const { amount } = result.data;

    if (amount > seller.walletBalance) {
      return NextResponse.json(
        { error: `Insufficient funds. Your available balance is $${seller.walletBalance.toFixed(2)}.` },
        { status: 400 }
      );
    }

    // Atomic conditional deduction prevents negative balances on concurrent requests
    const payout = await prisma.$transaction(async (tx) => {
      const updated = await tx.sellerProfile.updateMany({
        where: {
          id: seller.id,
          verificationStatus: 'VERIFIED',
          walletBalance: { gte: amount },
        },
        data: {
          walletBalance: { decrement: amount },
        },
      });

      if (updated.count === 0) {
        throw new Error('INSUFFICIENT_FUNDS');
      }

      return tx.sellerPayout.create({
        data: {
          sellerProfileId: seller.id,
          amount,
          currencyCode: 'USD',
          status: 'REQUESTED',
          bankDetailsJson: JSON.stringify({
            bankName: seller.bankName,
            accountNumber: seller.bankAccountNumber,
            accountName: seller.bankAccountName,
          }),
        },
      });
    });

    return NextResponse.json({ success: true, payout });
  } catch (error: any) {
    if (error?.message === 'INSUFFICIENT_FUNDS') {
      return NextResponse.json(
        { error: 'Insufficient wallet balance or unverified account.' },
        { status: 400 }
      );
    }
    console.error('Payout request error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
