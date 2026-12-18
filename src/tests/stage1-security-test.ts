import './load-env';
import { prisma } from '../lib/db/prisma';
import { hashPassword, signToken, verifyToken } from '../lib/auth/jwt';

const BASE_URL = process.env.TEST_BASE_URL || 'http://127.0.0.1:3005';

let passed = 0;
let failed = 0;

function assert(condition: boolean, label: string, detail?: string) {
  if (condition) {
    console.log(`  ✅ PASS: ${label}`);
    passed++;
  } else {
    console.error(`  ❌ FAIL: ${label}${detail ? ` -> ${detail}` : ''}`);
    failed++;
  }
}

async function reqWithCookie(
  path: string,
  options: { method?: string; cookie?: string; body?: any; ip?: string } = {}
) {
  const headers: Record<string, string> = {};
  if (options.cookie) headers['Cookie'] = options.cookie;
  if (options.body !== undefined) headers['Content-Type'] = 'application/json';
  if (options.ip) headers['x-forwarded-for'] = options.ip;

  const res = await fetch(`${BASE_URL}${path}`, {
    method: options.method || 'GET',
    headers,
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
    redirect: 'manual',
  });

  const setCookie = res.headers.get('set-cookie') || '';
  const text = await res.text();
  let json: any = null;
  try {
    json = JSON.parse(text);
  } catch {
    // HTML or empty body
  }
  return { status: res.status, headers: res.headers, setCookie, text, json };
}

async function loginAs(email: string, password: string, ip: string) {
  const res = await reqWithCookie('/api/auth/login', {
    method: 'POST',
    body: { email, password },
    ip,
  });
  const cookieMatch = res.setCookie.match(/nubimart_session=[^;]+/);
  return {
    status: res.status,
    cookie: cookieMatch ? cookieMatch[0] : '',
    json: res.json,
  };
}

async function runStage1SecurityTests() {
  console.log('🔐 ==========================================================');
  console.log('🔐 STAGE 1 SECURITY & ACCESS CONTROL LIVE VERIFICATION SUITE');
  console.log(`🔐 Target Server: ${BASE_URL}`);
  console.log('🔐 ==========================================================\n');

  const suffix = Date.now().toString();
  const createdUserIds: string[] = [];
  const createdOrderIds: string[] = [];
  const createdProductIds: string[] = [];

  try {
    // ------------------------------------------------------------------
    // 1. Unit Check: Production JWT Secret Enforcement (fail closed)
    // ------------------------------------------------------------------
    console.log('1️⃣ Testing JWT Secret Hardening...');
    const origEnv = process.env.NODE_ENV;
    const origSecret = process.env.JWT_SECRET;
    (process.env as any).NODE_ENV = 'production';
    delete process.env.JWT_SECRET;
    let threwOnMissingSecret = false;
    try {
      signToken({ userId: 'u1', email: 'x@y.com', name: 'X', role: 'CUSTOMER' });
    } catch {
      threwOnMissingSecret = true;
    }
    (process.env as any).NODE_ENV = origEnv;
    if (origSecret !== undefined) process.env.JWT_SECRET = origSecret;
    assert(threwOnMissingSecret, 'signToken throws in production when JWT_SECRET is missing');

    // Also verify valid token round-trip
    const validTok = signToken({ userId: 'u1', email: 'x@y.com', name: 'X', role: 'CUSTOMER' });
    assert(verifyToken(validTok)?.userId === 'u1', 'signToken/verifyToken succeeds with valid secret');

    // ------------------------------------------------------------------
    // 2. Setup Isolated Test Actors in Supabase
    // ------------------------------------------------------------------
    console.log('\n2️⃣ Provisioning isolated temporary test accounts...');
    const passHash = await hashPassword('TestSecurity2026!');

    const custA = await prisma.user.create({
      data: {
        email: `sec_cust_a_${suffix}@test.local`,
        name: 'Security Customer A',
        passwordHash: passHash,
        role: 'CUSTOMER',
        status: 'ACTIVE',
      },
    });
    const custB = await prisma.user.create({
      data: {
        email: `sec_cust_b_${suffix}@test.local`,
        name: 'Security Customer B',
        passwordHash: passHash,
        role: 'CUSTOMER',
        status: 'ACTIVE',
      },
    });
    const pendingSellerUser = await prisma.user.create({
      data: {
        email: `sec_pending_${suffix}@test.local`,
        name: 'Pending Seller',
        passwordHash: passHash,
        role: 'SELLER',
        status: 'ACTIVE',
        sellerProfile: {
          create: {
            businessName: `Pending Co ${suffix}`,
            businessType: 'REGISTERED_BUSINESS',
            countryCode: 'US',
            verificationStatus: 'SUBMITTED',
            store: {
              create: {
                name: `Pending Store ${suffix}`,
                slug: `pending-store-${suffix}`,
                isActive: false,
              },
            },
          },
        },
      },
      include: { sellerProfile: { include: { store: true } } },
    });
    const rejectedSellerUser = await prisma.user.create({
      data: {
        email: `sec_rejected_${suffix}@test.local`,
        name: 'Rejected Seller',
        passwordHash: passHash,
        role: 'SELLER',
        status: 'ACTIVE',
        sellerProfile: {
          create: {
            businessName: `Rejected Co ${suffix}`,
            businessType: 'REGISTERED_BUSINESS',
            countryCode: 'US',
            verificationStatus: 'REJECTED',
            rejectionReason: 'Expired certificate',
            store: {
              create: {
                name: `Rejected Store ${suffix}`,
                slug: `rejected-store-${suffix}`,
                isActive: false,
              },
            },
          },
        },
      },
      include: { sellerProfile: { include: { store: true } } },
    });
    const suspendedSellerUser = await prisma.user.create({
      data: {
        email: `sec_suspended_seller_${suffix}@test.local`,
        name: 'Suspended Seller',
        passwordHash: passHash,
        role: 'SELLER',
        status: 'SUSPENDED',
        sellerProfile: {
          create: {
            businessName: `Suspended Co ${suffix}`,
            businessType: 'REGISTERED_BUSINESS',
            countryCode: 'US',
            verificationStatus: 'VERIFIED',
            walletBalance: 250,
            store: {
              create: {
                name: `Suspended Store ${suffix}`,
                slug: `suspended-store-${suffix}`,
                isActive: true,
              },
            },
          },
        },
      },
      include: { sellerProfile: { include: { store: true } } },
    });
    const suspendedAdminUser = await prisma.user.create({
      data: {
        email: `sec_suspended_admin_${suffix}@test.local`,
        name: 'Suspended Admin',
        passwordHash: passHash,
        role: 'ADMIN',
        status: 'SUSPENDED',
      },
    });
    const activeAdminUser = await prisma.user.create({
      data: {
        email: `sec_admin_${suffix}@test.local`,
        name: 'Active Admin',
        passwordHash: passHash,
        role: 'ADMIN',
        status: 'ACTIVE',
      },
    });

    createdUserIds.push(
      custA.id,
      custB.id,
      pendingSellerUser.id,
      rejectedSellerUser.id,
      suspendedSellerUser.id,
      suspendedAdminUser.id,
      activeAdminUser.id
    );

    const anyCategory = await prisma.category.findFirst();
    const activeProduct = await prisma.product.findFirst({
      where: { status: 'APPROVED', store: { isActive: true } },
    });
    assert(!!anyCategory && !!activeProduct, 'Seeded category and active product available for tests');

    // Create an APPROVED product inside the inactive pending store to verify catalog isolation!
    const hiddenInactiveProd = await prisma.product.create({
      data: {
        storeId: pendingSellerUser.sellerProfile!.store!.id,
        categoryId: anyCategory!.id,
        name: `HIDDEN_INACTIVE_PRODUCT_${suffix}`,
        slug: `hidden-inactive-${suffix}`,
        description: 'Product under unverified inactive store',
        basePrice: 50,
        sku: `HID-${suffix}`,
        status: 'APPROVED',
      },
    });
    createdProductIds.push(hiddenInactiveProd.id);

    // ------------------------------------------------------------------
    // 3. Log in Actors & Check Stale JWT for Suspended Users
    // ------------------------------------------------------------------
    console.log('\n3️⃣ Testing Authentication & Suspended JWT Enforcement...');
    const custALogin = await loginAs(custA.email, 'TestSecurity2026!', '10.1.0.1');
    const custBLogin = await loginAs(custB.email, 'TestSecurity2026!', '10.1.0.2');
    const pendingLogin = await loginAs(pendingSellerUser.email, 'TestSecurity2026!', '10.1.0.3');
    const rejectedLogin = await loginAs(rejectedSellerUser.email, 'TestSecurity2026!', '10.1.0.4');
    const verifiedSellerLogin = await loginAs('seller@nubimart.com', 'Seller2026!', '10.1.0.5');
    const adminLogin = await loginAs(activeAdminUser.email, 'TestSecurity2026!', '10.1.0.6');
    const suspendedLogin = await loginAs(suspendedAdminUser.email, 'TestSecurity2026!', '10.1.0.7');

    assert(custALogin.status === 200 && !!custALogin.cookie, 'Customer A login succeeds');
    assert(verifiedSellerLogin.status === 200 && !!verifiedSellerLogin.cookie, 'Verified Seller login succeeds');
    assert(adminLogin.status === 200 && !!adminLogin.cookie, 'Active Admin login succeeds');
    assert(suspendedLogin.status === 403, 'Suspended user blocked from logging in (HTTP 403)');

    // Forge/issue stale JWTs as if users were active before suspension
    const staleSuspendedSellerCookie = `nubimart_session=${signToken({
      userId: suspendedSellerUser.id,
      email: suspendedSellerUser.email,
      name: suspendedSellerUser.name,
      role: 'SELLER',
    })}`;
    const staleSuspendedAdminCookie = `nubimart_session=${signToken({
      userId: suspendedAdminUser.id,
      email: suspendedAdminUser.email,
      name: suspendedAdminUser.name,
      role: 'ADMIN',
    })}`;

    // ------------------------------------------------------------------
    // 4. Test Guest Checkout Hijack & Payment Integrity
    // ------------------------------------------------------------------
    console.log('\n4️⃣ Testing Checkout Auth & Payment Integrity...');
    const guestCheckout = await reqWithCookie('/api/checkout/create-order', {
      method: 'POST',
      ip: '10.2.0.1',
      body: {
        items: [{ productId: activeProduct!.id, quantity: 1 }],
        shippingAddress: {
          fullName: 'Guest Attacker',
          phone: '+15550001111',
          street: '100 Test Ave',
          city: 'Austin',
          state: 'TX',
          postalCode: '78701',
          countryCode: 'US',
        },
        paymentMethod: 'TEST_GATEWAY',
      },
    });
    assert(guestCheckout.status === 401, `Guest checkout rejected with 401 (Got ${guestCheckout.status})`);

    const liveGatewayBypass = await reqWithCookie('/api/checkout/create-order', {
      method: 'POST',
      cookie: custALogin.cookie,
      ip: '10.2.0.2',
      body: {
        items: [{ productId: activeProduct!.id, quantity: 1 }],
        shippingAddress: {
          fullName: 'Customer A',
          phone: '+15550002222',
          street: '200 Private Ln',
          city: 'Seattle',
          state: 'WA',
          postalCode: '98101',
          countryCode: 'US',
        },
        paymentMethod: 'STRIPE',
      },
    });
    assert(
      liveGatewayBypass.status === 400,
      `Unverified STRIPE checkout rejected (Got ${liveGatewayBypass.status})`
    );

    const sandboxCheckout = await reqWithCookie('/api/checkout/create-order', {
      method: 'POST',
      cookie: custALogin.cookie,
      ip: '10.2.0.3',
      body: {
        items: [{ productId: activeProduct!.id, quantity: 1 }],
        shippingAddress: {
          fullName: 'Customer A SecretName',
          phone: '+15559998888',
          street: '777 Secret Street',
          city: 'Seattle',
          state: 'WA',
          postalCode: '98101',
          countryCode: 'US',
        },
        paymentMethod: 'TEST_GATEWAY',
      },
    });
    assert(
      sandboxCheckout.status === 200 && sandboxCheckout.json?.paymentMode === 'SANDBOX_TEST',
      `Authenticated customer A sandbox order created cleanly (Got ${sandboxCheckout.status})`
    );
    if (sandboxCheckout.json?.orderId) createdOrderIds.push(sandboxCheckout.json.orderId);
    const createdOrderNum = sandboxCheckout.json?.orderNumber;

    // ------------------------------------------------------------------
    // 5. Test /orders/[orderNumber] PII Protection Across All 5 Actors
    // ------------------------------------------------------------------
    console.log('\n5️⃣ Testing /orders/[orderNumber] Access Control...');
    const orderGuest = await reqWithCookie(`/orders/${createdOrderNum}`);
    assert(
      orderGuest.status === 307 && !orderGuest.text.includes('777 Secret Street'),
      `Guest redirected away from /orders/${createdOrderNum} without PII exposure (status ${orderGuest.status})`
    );

    const orderOtherCust = await reqWithCookie(`/orders/${createdOrderNum}`, { cookie: custBLogin.cookie });
    assert(
      orderOtherCust.text.includes('Private Order Access Restricted') &&
        !orderOtherCust.text.includes('777 Secret Street') &&
        !orderOtherCust.text.includes('+15559998888'),
      'Customer B cannot view Customer A PII on /orders/[orderNumber]'
    );

    const orderSeller = await reqWithCookie(`/orders/${createdOrderNum}`, { cookie: verifiedSellerLogin.cookie });
    assert(
      orderSeller.text.includes('Private Order Access Restricted') &&
        !orderSeller.text.includes('777 Secret Street'),
      'Unrelated seller cannot view Customer A PII on /orders/[orderNumber]'
    );

    const orderOwner = await reqWithCookie(`/orders/${createdOrderNum}`, { cookie: custALogin.cookie });
    assert(
      orderOwner.status === 200 &&
        orderOwner.text.includes('777 Secret Street') &&
        orderOwner.text.includes('SANDBOX TEST MODE'),
      'Owning Customer A can view their order confirmation and sandbox notice'
    );

    const orderAdmin = await reqWithCookie(`/orders/${createdOrderNum}`, { cookie: adminLogin.cookie });
    assert(
      orderAdmin.status === 200 && orderAdmin.text.includes('777 Secret Street'),
      'Authorized Admin can view order audit details'
    );

    const publicTracker = await reqWithCookie(`/track-your-order?orderId=${createdOrderNum}`);
    assert(
      publicTracker.status === 200 &&
        publicTracker.text.includes(createdOrderNum) &&
        !publicTracker.text.includes('777 Secret Street') &&
        !publicTracker.text.includes('+15559998888'),
      'Public /track-your-order shows tracking milestones without exposing customer PII'
    );

    // ------------------------------------------------------------------
    // 6. Test Seller Verification, RBAC, & Cross-Tenant Isolation
    // ------------------------------------------------------------------
    console.log('\n6️⃣ Testing Seller Verification & Cross-Vendor Isolation...');
    const custProductAttempt = await reqWithCookie('/api/seller/products', {
      method: 'POST',
      cookie: custALogin.cookie,
      body: {
        name: 'Forbidden Product',
        categoryId: anyCategory!.id,
        description: 'Should be blocked',
        basePrice: 20,
        sku: `FORB-${suffix}`,
        stockQuantity: 5,
        imageUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e',
      },
    });
    assert(custProductAttempt.status === 403, `Customer blocked from POST /api/seller/products (Got ${custProductAttempt.status})`);

    const pendingProductAttempt = await reqWithCookie('/api/seller/products', {
      method: 'POST',
      cookie: pendingLogin.cookie,
      body: {
        name: 'Pending Bypass Product',
        categoryId: anyCategory!.id,
        description: 'Unverified seller attempt',
        basePrice: 20,
        sku: `PEND-${suffix}`,
        stockQuantity: 5,
        imageUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e',
      },
    });
    assert(pendingProductAttempt.status === 403, `Pending unverified seller blocked from creating product (Got ${pendingProductAttempt.status})`);

    const rejectedProductAttempt = await reqWithCookie('/api/seller/products', {
      method: 'POST',
      cookie: rejectedLogin.cookie,
      body: {
        name: 'Rejected Bypass Product',
        categoryId: anyCategory!.id,
        description: 'Rejected seller attempt',
        basePrice: 20,
        sku: `REJ-${suffix}`,
        stockQuantity: 5,
        imageUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e',
      },
    });
    assert(rejectedProductAttempt.status === 403, `Rejected seller blocked from creating product (Got ${rejectedProductAttempt.status})`);

    const suspendedPayoutAttempt = await reqWithCookie('/api/seller/payout', {
      method: 'POST',
      cookie: staleSuspendedSellerCookie,
      body: { amount: 50 },
    });
    assert(suspendedPayoutAttempt.status === 403, `Suspended seller with stale JWT blocked from payout (Got ${suspendedPayoutAttempt.status})`);

    // Cross-seller dispatch attempt
    const otherSubOrder = await prisma.fulfillmentOrder.findFirst({
      where: { orderId: sandboxCheckout.json?.orderId },
    });
    if (otherSubOrder) {
      const crossDispatch = await reqWithCookie(`/api/seller/orders/${otherSubOrder.id}/dispatch`, {
        method: 'POST',
        cookie: pendingLogin.cookie,
      });
      assert(crossDispatch.status === 403, `Other/unverified seller blocked from dispatching order (Got ${crossDispatch.status})`);
    }

    // ------------------------------------------------------------------
    // 7. Test Admin Authorization & Stale Suspended Admin JWT
    // ------------------------------------------------------------------
    console.log('\n7️⃣ Testing Admin RBAC & Suspended Admin Block...');
    const custAdminVerify = await reqWithCookie(`/api/admin/sellers/${pendingSellerUser.sellerProfile!.id}/verify`, {
      method: 'POST',
      cookie: custALogin.cookie,
      body: { action: 'APPROVE' },
    });
    assert(custAdminVerify.status === 403, `Customer blocked from approving seller (Got ${custAdminVerify.status})`);

    const suspendedAdminVerify = await reqWithCookie(`/api/admin/sellers/${pendingSellerUser.sellerProfile!.id}/verify`, {
      method: 'POST',
      cookie: staleSuspendedAdminCookie,
      body: { action: 'APPROVE' },
    });
    assert(suspendedAdminVerify.status === 403, `Suspended admin with stale JWT blocked from approving seller (Got ${suspendedAdminVerify.status})`);

    const adminPageAsCust = await reqWithCookie('/admin', { cookie: custALogin.cookie });
    assert(adminPageAsCust.status === 307, `Customer redirected away from /admin page (Got ${adminPageAsCust.status})`);

    // ------------------------------------------------------------------
    // 8. Test Public Catalog Exclusion of Inactive / Unverified Stores
    // ------------------------------------------------------------------
    console.log('\n8️⃣ Testing Public Catalog Store Activation Filtering...');
    const homeHtml = await reqWithCookie('/');
    const shopHtml = await reqWithCookie('/shop');
    const shopSearchHtml = await reqWithCookie(`/shop?q=HIDDEN_INACTIVE_PRODUCT_${suffix}`);
    const inactiveDetail = await reqWithCookie(`/product/${hiddenInactiveProd.slug}`);
    assert(!homeHtml.text.includes(hiddenInactiveProd.slug), 'Homepage excludes products from inactive stores');
    assert(!shopHtml.text.includes(hiddenInactiveProd.slug), 'Unfiltered shop catalog excludes products from inactive stores');
    assert(!shopSearchHtml.text.includes(hiddenInactiveProd.slug), 'Filtered shop search excludes products from inactive stores');
    assert(inactiveDetail.status === 404, `Product detail returns 404 for inactive store product (Got ${inactiveDetail.status})`);

    // ------------------------------------------------------------------
    // 9. Test Production Demo Credentials Hidden on /login
    // ------------------------------------------------------------------
    console.log('\n9️⃣ Checking Production /login Demo Credential Guard...');
    const loginPageHtml = await reqWithCookie('/login');
    assert(
      loginPageHtml.status === 200 &&
        !loginPageHtml.text.includes('Customer2026!') &&
        !loginPageHtml.text.includes('Seller2026!') &&
        !loginPageHtml.text.includes('Admin2026!'),
      'Production /login page does not expose demo credentials or quick-login buttons'
    );

    // ------------------------------------------------------------------
    // 10. Test Rate Limiting on Public Auth Endpoints
    // ------------------------------------------------------------------
    console.log('\n🔟 Testing Rate Limiting on /api/auth/register...');
    let hit429 = false;
    for (let i = 0; i < 12; i++) {
      const r = await reqWithCookie('/api/auth/register', {
        method: 'POST',
        ip: '198.51.100.99',
        body: { name: 'Rate Test', email: 'bad-email', password: '123' },
      });
      if (r.status === 429) {
        hit429 = true;
        break;
      }
    }
    assert(hit429, 'Rate limiter enforces HTTP 429 after repeated requests from same IP');

    console.log('\n==========================================================');
    console.log(`🏁 STAGE 1 SECURITY TEST SUMMARY: ${passed} PASSED, ${failed} FAILED`);
    console.log('==========================================================\n');

    if (failed > 0) {
      process.exitCode = 1;
    }
  } catch (err) {
    console.error('Fatal test suite error:', err);
    process.exitCode = 1;
  } finally {
    // Cleanup temporary records in safe FK order
    if (createdOrderIds.length > 0) {
      await prisma.order.deleteMany({ where: { id: { in: createdOrderIds } } }).catch(() => {});
    }
    if (createdProductIds.length > 0) {
      await prisma.product.deleteMany({ where: { id: { in: createdProductIds } } }).catch(() => {});
    }
    if (createdUserIds.length > 0) {
      await prisma.user.deleteMany({ where: { id: { in: createdUserIds } } }).catch(() => {});
    }
    await prisma.$disconnect();
  }
}

runStage1SecurityTests();
