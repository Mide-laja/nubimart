import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db/prisma';
import { getActiveUserFromSession } from '@/lib/auth/session';
import { enforceRateLimit } from '@/lib/security/rate-limit';
import { slugify } from '@/lib/utils/formatters';
import { z } from 'zod';

const sellerOnboardSchema = z.object({
  businessName: z.string().min(2),
  businessType: z.enum(['INDIVIDUAL', 'REGISTERED_BUSINESS', 'CORPORATION']),
  regNumber: z.string().min(2),
  taxId: z.string().min(2),
  countryCode: z.string().length(2),
  storeName: z.string().min(2),
  storeDescription: z.string().min(5),
  bankName: z.string().min(2),
  bankAccountNumber: z.string().min(5),
  bankAccountName: z.string().min(2),
  idDocumentUrl: z.string().optional(),
  proofOfAddressUrl: z.string().optional(),
});

export async function POST(req: Request) {
  try {
    const rateLimited = enforceRateLimit(req, 'seller_onboard', 10, 15 * 60 * 1000);
    if (rateLimited) return rateLimited;

    const auth = await getActiveUserFromSession();
    if (!auth.ok) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    if (auth.user.role === 'ADMIN') {
      return NextResponse.json(
        { error: 'Administrator accounts cannot submit vendor applications.' },
        { status: 403 }
      );
    }

    const body = await req.json();
    const result = sellerOnboardSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: 'Invalid application form data', details: result.error.format() },
        { status: 400 }
      );
    }

    const data = result.data;
    const baseSlug = slugify(data.storeName);
    const storeSlug = `${baseSlug}-${Math.floor(100 + Math.random() * 900)}`;

    const existingProfile = await prisma.sellerProfile.findUnique({
      where: { userId: auth.user.id },
    });

    if (existingProfile) {
      return NextResponse.json(
        { error: 'You have already submitted a seller application for this account.' },
        { status: 400 }
      );
    }

    // Create seller profile and store inside a single transaction
    const newProfile = await prisma.$transaction(async (tx) => {
      const profile = await tx.sellerProfile.create({
        data: {
          userId: auth.user.id,
          businessName: data.businessName,
          businessType: data.businessType,
          regNumber: data.regNumber,
          taxId: data.taxId,
          countryCode: data.countryCode.toUpperCase(),
          verificationStatus: 'SUBMITTED', // Server-enforced; never trust client status
          bankName: data.bankName,
          bankAccountNumber: data.bankAccountNumber,
          bankAccountName: data.bankAccountName,
          idDocumentUrl: data.idDocumentUrl,
          proofOfAddressUrl: data.proofOfAddressUrl,
          store: {
            create: {
              name: data.storeName,
              slug: storeSlug,
              description: data.storeDescription,
              isActive: false, // Activated only when admin approves KYC
            },
          },
        },
        include: { store: true },
      });

      await tx.user.update({
        where: { id: auth.user.id },
        data: { role: 'SELLER' },
      });

      await tx.auditLog.create({
        data: {
          userId: auth.user.id,
          action: 'SELLER_APPLICATION_SUBMITTED',
          resource: 'SellerProfile',
          resourceId: profile.id,
          detailsJson: JSON.stringify({ businessName: data.businessName, country: data.countryCode }),
        },
      });

      return profile;
    });

    return NextResponse.json({ success: true, profile: newProfile });
  } catch (error) {
    console.error('Seller onboard error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
