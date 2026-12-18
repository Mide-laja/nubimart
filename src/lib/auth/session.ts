import { prisma } from '@/lib/db/prisma';
import { getSession } from './jwt';

export interface ActiveSessionUser {
  id: string;
  email: string;
  name: string;
  role: 'CUSTOMER' | 'SELLER' | 'ADMIN';
  status: string;
  sellerProfile: {
    id: string;
    businessName: string;
    verificationStatus: string;
    rejectionReason: string | null;
    countryCode: string;
    regNumber: string | null;
    walletBalance: number;
    pendingBalance: number;
    bankName: string | null;
    bankAccountNumber: string | null;
    bankAccountName: string | null;
    store: {
      id: string;
      name: string;
      slug: string;
      isActive: boolean;
    } | null;
  } | null;
}

export type SessionCheckResult =
  | { ok: true; user: ActiveSessionUser }
  | { ok: false; status: 401 | 403; error: string };

/**
 * Resolves the signed JWT cookie and verifies live DB account status and role.
 * Suspended or deleted accounts cannot continue using stale JWT claims.
 */
export async function getActiveUserFromSession(): Promise<SessionCheckResult> {
  const session = await getSession();
  if (!session) {
    return { ok: false, status: 401, error: 'Authentication required. Please sign in.' };
  }

  const dbUser = await prisma.user.findUnique({
    where: { id: session.userId },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      status: true,
      sellerProfile: {
        select: {
          id: true,
          businessName: true,
          verificationStatus: true,
          rejectionReason: true,
          countryCode: true,
          regNumber: true,
          walletBalance: true,
          pendingBalance: true,
          bankName: true,
          bankAccountNumber: true,
          bankAccountName: true,
          store: {
            select: {
              id: true,
              name: true,
              slug: true,
              isActive: true,
            },
          },
        },
      },
    },
  });

  if (!dbUser || dbUser.status !== 'ACTIVE') {
    return {
      ok: false,
      status: 403,
      error: 'Your account is suspended or inactive. Access denied.',
    };
  }

  return {
    ok: true,
    user: {
      ...dbUser,
      role: dbUser.role as 'CUSTOMER' | 'SELLER' | 'ADMIN',
    },
  };
}

/**
 * Enforces an active DB user with ADMIN role.
 */
export async function requireAdminUser(): Promise<SessionCheckResult> {
  const auth = await getActiveUserFromSession();
  if (!auth.ok) return auth;

  if (auth.user.role !== 'ADMIN') {
    return { ok: false, status: 403, error: 'Unauthorized: Administrator privileges required.' };
  }

  return auth;
}

/**
 * Enforces an active DB user with SELLER/ADMIN role and a VERIFIED, active seller store.
 */
export async function requireVerifiedSeller(): Promise<SessionCheckResult> {
  const auth = await getActiveUserFromSession();
  if (!auth.ok) return auth;

  if (auth.user.role !== 'SELLER' && auth.user.role !== 'ADMIN') {
    return { ok: false, status: 403, error: 'Unauthorized: Seller account required.' };
  }

  if (!auth.user.sellerProfile || !auth.user.sellerProfile.store) {
    return { ok: false, status: 403, error: 'Seller storefront profile not found.' };
  }

  if (auth.user.sellerProfile.verificationStatus !== 'VERIFIED' || !auth.user.sellerProfile.store.isActive) {
    return {
      ok: false,
      status: 403,
      error: `Seller KYC verification must be VERIFIED before performing this action (current status: ${auth.user.sellerProfile.verificationStatus}).`,
    };
  }

  return auth;
}
