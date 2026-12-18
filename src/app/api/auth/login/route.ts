import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db/prisma';
import { verifyPassword, signToken, getSessionCookieOptions } from '@/lib/auth/jwt';
import { enforceRateLimit } from '@/lib/security/rate-limit';
import { z } from 'zod';

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

export async function POST(req: Request) {
  try {
    const rateLimited = enforceRateLimit(req, 'auth_login', 20, 15 * 60 * 1000);
    if (rateLimited) return rateLimited;

    const body = await req.json();
    const result = loginSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: 'Invalid email or password format' },
        { status: 400 }
      );
    }

    const { email, password } = result.data;

    const user = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
      include: {
        sellerProfile: {
          include: { store: true },
        },
      },
    });

    if (!user) {
      return NextResponse.json(
        { error: 'Invalid credentials. Please verify your email and password.' },
        { status: 401 }
      );
    }

    if (user.status !== 'ACTIVE') {
      return NextResponse.json(
        { error: 'Your account is suspended or inactive. Please contact platform support.' },
        { status: 403 }
      );
    }

    const isValid = await verifyPassword(password, user.passwordHash);
    if (!isValid) {
      return NextResponse.json(
        { error: 'Invalid credentials. Please verify your email and password.' },
        { status: 401 }
      );
    }

    const tokenPayload = {
      userId: user.id,
      email: user.email,
      name: user.name,
      role: user.role as 'CUSTOMER' | 'SELLER' | 'ADMIN',
    };

    const token = signToken(tokenPayload);
    const cookieOptions = getSessionCookieOptions();

    const response = NextResponse.json({
      success: true,
      user: {
        ...tokenPayload,
        sellerProfile: user.sellerProfile,
      },
    });

    response.cookies.set(cookieOptions.name, token, cookieOptions);
    return response;
  } catch (error: any) {
    console.error('Login API error:', error);
    const isDbUnreachable =
      error?.name === 'PrismaClientInitializationError' ||
      error?.code === 'P1001' ||
      error?.code === 'P1002';
    if (isDbUnreachable) {
      return NextResponse.json(
        { error: 'Database connection timed out. Please try signing in again in a moment.' },
        { status: 503 }
      );
    }
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
