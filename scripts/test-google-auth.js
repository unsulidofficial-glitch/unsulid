/* eslint-disable no-console */
const assert = require('assert');
const path = require('path');
const fs = require('fs');

// Load root/api env for PostgreSQL connection
const envPath = path.resolve(__dirname, '../apps/api/.env');
if (fs.existsSync(envPath)) {
  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const m = line.match(/^([A-Z0-9_]+)="(.*)"$/);
    if (m && !process.env[m[1]]) {
      process.env[m[1]] = m[2];
    }
  }
}

// Configure test Google Client ID for backend verifier
process.env.GOOGLE_CLIENT_ID = 'test-google-client-id.apps.googleusercontent.com';
process.env.GOOGLE_CLIENT_SECRET = 'test-google-client-secret';
process.env.GOOGLE_CALLBACK_URL = 'http://localhost:3001/api/auth/google/callback';
process.env.FRONTEND_URL = 'http://localhost:3001';
process.env.PORT = '3099';

const { OAuth2Client } = require(path.resolve(__dirname, '../node_modules/google-auth-library'));
const { NestFactory } = require(path.resolve(__dirname, '../node_modules/@nestjs/core'));
const { ValidationPipe } = require(path.resolve(__dirname, '../node_modules/@nestjs/common'));
const cookieParser = require(path.resolve(__dirname, '../node_modules/cookie-parser'));

// Stub OAuth2Client.verifyIdToken to simulate Google cryptographic token validation in test environment
const MOCK_TOKENS = {
  valid_new_user_token: {
    sub: 'google_sub_test_user_9001',
    email: 'ananya.test@example.com',
    email_verified: true,
    name: 'Ananya Verma',
    picture: 'https://lh3.googleusercontent.com/a/test-avatar',
    iss: 'https://accounts.google.com',
  },
  valid_existing_rajesh_token: {
    sub: 'google_sub_rajesh_legacy_link',
    email: 'rajesh@unsulid.com',
    email_verified: true,
    name: 'Rajesh Kumar',
    picture: 'https://lh3.googleusercontent.com/a/rajesh-avatar',
    iss: 'https://accounts.google.com',
  },
  unverified_email_token: {
    sub: 'google_sub_unverified',
    email: 'unverified@example.com',
    email_verified: false,
    iss: 'https://accounts.google.com',
  },
  wrong_issuer_token: {
    sub: 'google_sub_bad_iss',
    email: 'badiss@example.com',
    email_verified: true,
    iss: 'https://evil-issuer.com',
  },
};

OAuth2Client.prototype.verifyIdToken = async function ({ idToken }) {
  const payload = MOCK_TOKENS[idToken];
  if (!payload) {
    throw new Error('Invalid token signature');
  }
  return {
    getPayload: () => payload,
  };
};

// Load compiled Nest AppModule (register tsconfig paths if needed — dist uses relative or tsconfig-paths)
require(path.resolve(__dirname, '../node_modules/tsconfig-paths')).register({
  baseUrl: path.resolve(__dirname, '../apps/api/dist'),
  paths: { '@/*': ['*'] },
});

const { AppModule } = require(path.resolve(__dirname, '../apps/api/dist/app.module'));
const { PrismaService } = require(path.resolve(__dirname, '../apps/api/dist/database/prisma.service'));
const { AuthService } = require(path.resolve(__dirname, '../apps/api/dist/modules/auth/auth.service'));

function extractCookies(setCookieHeaders = []) {
  const jar = {};
  for (const header of setCookieHeaders) {
    const [pair] = header.split(';');
    const eqIdx = pair.indexOf('=');
    if (eqIdx > -1) {
      const name = pair.slice(0, eqIdx).trim();
      const value = pair.slice(eqIdx + 1).trim();
      jar[name] = value;
    }
  }
  return jar;
}

function formatCookieHeader(jar) {
  return Object.entries(jar)
    .filter(([, v]) => v !== '')
    .map(([k, v]) => `${k}=${v}`)
    .join('; ');
}

async function runTests() {
  let passed = 0;
  let failed = 0;

  const check = (cond, name) => {
    if (cond) {
      console.log(`  ✅ PASS: ${name}`);
      passed++;
    } else {
      console.error(`  ❌ FAIL: ${name}`);
      failed++;
    }
  };

  const app = await NestFactory.create(AppModule, { logger: ['error'] });
  app.use(cookieParser());
  app.setGlobalPrefix('api', { exclude: ['/', 'health', 'api'] });
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: false,
      transformOptions: { enableImplicitConversion: true },
    })
  );

  await app.listen(3099);
  const baseUrl = 'http://localhost:3099/api';
  const prisma = app.get(PrismaService);
  const authService = app.get(AuthService);

  console.log('\n========================================================');
  console.log('  RUNNING GOOGLE SIGN-IN & PROFILE E2E TEST SUITE');
  console.log('========================================================\n');

  try {
    // Cleanup any leftover test user from previous runs
    if (prisma.isConnected) {
      await prisma.order.deleteMany({ where: { user: { googleId: 'google_sub_test_user_9001' } } });
      await prisma.user.deleteMany({ where: { googleId: 'google_sub_test_user_9001' } });
      await prisma.user.updateMany({
        where: { id: 'usr_rajesh' },
        data: { googleId: null },
      });
    }

    // 1. Obsolete OTP routes removed
    console.log('[1] Obsolete Phone OTP Removal');
    const sendOtpRes = await fetch(`${baseUrl}/auth/send-otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phone: '9876543210' }),
    });
    check(sendOtpRes.status === 404, 'POST /api/auth/send-otp removed (404)');

    const verifyOtpRes = await fetch(`${baseUrl}/auth/verify-otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phone: '9876543210', otp: '123456' }),
    });
    check(verifyOtpRes.status === 404, 'POST /api/auth/verify-otp removed (404)');

    // 2. OAuth Redirect Validation & Cancelled / Tampered State
    console.log('\n[2] Google OAuth Security, Redirects & Error States');
    check(
      authService.sanitizeRedirectPath('https://evil.com') === '/account',
      'Open redirect URL sanitized to safe relative path'
    );
    check(
      authService.sanitizeRedirectPath('//evil.com') === '/account',
      'Protocol-relative open redirect sanitized'
    );
    check(
      authService.sanitizeRedirectPath('/checkout') === '/checkout',
      'Valid relative redirect /checkout preserved'
    );

    const oauthStartRes = await fetch(`${baseUrl}/auth/google?redirect=/checkout`, {
      redirect: 'manual',
    });
    const oauthLocation = oauthStartRes.headers.get('location') || '';
    const oauthCookies = extractCookies(oauthStartRes.headers.getSetCookie());
    check(
      oauthStartRes.status === 302 && oauthLocation.startsWith('https://accounts.google.com/'),
      'GET /api/auth/google redirects to Google OAuth consent screen with state cookie'
    );
    check(Boolean(oauthCookies.unsulid_oauth_state), 'HttpOnly signed OAuth state cookie issued');

    const cancelRes = await fetch(`${baseUrl}/auth/google/callback?error=access_denied`, {
      redirect: 'manual',
    });
    check(
      cancelRes.status === 302 && (cancelRes.headers.get('location') || '').includes('auth_error=cancelled'),
      'Cancelled Google login redirects with auth_error=cancelled'
    );

    const tamperRes = await fetch(
      `${baseUrl}/auth/google/callback?code=fake_code&state=tampered_state`,
      {
        redirect: 'manual',
        headers: { Cookie: formatCookieHeader(oauthCookies) },
      }
    );
    check(
      tamperRes.status === 302 &&
        (tamperRes.headers.get('location') || '').includes('auth_error=invalid_state'),
      'CSRF state mismatch rejected with auth_error=invalid_state'
    );

    // 3. Invalid Google ID tokens rejected
    console.log('\n[3] Invalid Google ID Token Rejection');
    const badTokenRes = await fetch(`${baseUrl}/auth/google/token`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idToken: 'completely_fake_token' }),
    });
    check(badTokenRes.status === 401, 'Fake Google ID token rejected (401)');

    const unverifiedRes = await fetch(`${baseUrl}/auth/google/token`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idToken: 'unverified_email_token' }),
    });
    check(unverifiedRes.status === 401, 'Unverified Google email rejected (401)');

    const badIssRes = await fetch(`${baseUrl}/auth/google/token`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idToken: 'wrong_issuer_token' }),
    });
    check(badIssRes.status === 401, 'Wrong Google token issuer rejected (401)');

    // 4. First-time Google Login
    console.log('\n[4] First-Time Google Sign-In & Optional Phone/Address');
    const loginRes = await fetch(`${baseUrl}/auth/google/token`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idToken: 'valid_new_user_token' }),
    });
    const loginBody = await loginRes.json();
    const sessionJar = extractCookies(loginRes.headers.getSetCookie());

    check(loginRes.status === 200 && loginBody.success === true, 'First-time Google sign-in succeeds');
    check(loginBody.isNewUser === true, 'Account created on first sign-in (isNewUser=true)');
    check(
      loginBody.user.email === 'ananya.test@example.com' &&
        loginBody.user.name === 'Ananya Verma' &&
        loginBody.user.avatarUrl === 'https://lh3.googleusercontent.com/a/test-avatar',
      'Google name, email, and profile photo saved'
    );
    check(
      loginBody.user.phone === null && loginBody.user.address === null,
      'Phone number and address remain optional/null until entered manually'
    );
    check(
      Boolean(sessionJar.unsulid_session) && Boolean(sessionJar.unsulid_csrf),
      'HTTP-only session cookie and CSRF cookie issued (no Google token leaked to client)'
    );
    check(!loginBody.token && !loginBody.idToken, 'Raw session/Google tokens not exposed in response JSON');

    // 5. Session Persistence & CSRF Protection & Profile Update
    console.log('\n[5] Session Persistence, CSRF Protection & Profile Editing');
    const meRes = await fetch(`${baseUrl}/auth/me`, {
      headers: { Cookie: formatCookieHeader(sessionJar) },
    });
    const meBody = await meRes.json();
    check(meBody.authenticated === true && meBody.user.email === 'ananya.test@example.com', 'GET /api/auth/me validates HTTP-only cookie');

    // Verify CSRF protection blocks missing x-csrf-token when Origin is present
    const csrfBlockedRes = await fetch(`${baseUrl}/auth/profile`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Origin: 'http://localhost:3001',
        Cookie: formatCookieHeader(sessionJar),
      },
      body: JSON.stringify({ name: 'Should Fail' }),
    });
    check(csrfBlockedRes.status === 403, 'CSRF protection blocks cookie mutation without x-csrf-token (403)');

    // Valid profile update with CSRF token
    const profileUpdateRes = await fetch(`${baseUrl}/auth/profile`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Origin: 'http://localhost:3001',
        'x-csrf-token': sessionJar.unsulid_csrf,
        Cookie: formatCookieHeader(sessionJar),
      },
      body: JSON.stringify({
        name: 'Ananya Verma-Shah',
        phone: '9876543210',
        address: '402 Velvet Towers, Athwa Lines',
        city: 'Surat',
        state: 'Gujarat',
        pinCode: '395007',
      }),
    });
    const profileUpdateBody = await profileUpdateRes.json();
    check(
      profileUpdateRes.status === 200 &&
        profileUpdateBody.user.phone === '+919876543210' &&
        profileUpdateBody.user.city === 'Surat' &&
        profileUpdateBody.user.pinCode === '395007',
      'Profile edits saved to database (phone, address, city, state, pinCode)'
    );

    // Profile update with optional phone/address cleared
    const optionalClearRes = await fetch(`${baseUrl}/auth/profile`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Origin: 'http://localhost:3001',
        'x-csrf-token': sessionJar.unsulid_csrf,
        Cookie: formatCookieHeader(sessionJar),
      },
      body: JSON.stringify({
        name: 'Ananya Verma',
        phone: '',
        address: '',
        city: '',
        state: '',
        pinCode: '',
      }),
    });
    const optionalClearBody = await optionalClearRes.json();
    check(
      optionalClearRes.status === 200 && optionalClearBody.user.phone === null,
      'Missing/cleared optional phone & address allowed on profile save'
    );

    // Re-save full profile for checkout test
    await fetch(`${baseUrl}/auth/profile`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Origin: 'http://localhost:3001',
        'x-csrf-token': sessionJar.unsulid_csrf,
        Cookie: formatCookieHeader(sessionJar),
      },
      body: JSON.stringify({
        name: 'Ananya Verma',
        phone: '9876543210',
        address: '402 Velvet Towers, Athwa Lines',
        city: 'Surat',
        state: 'Gujarat',
        pinCode: '395007',
      }),
    });

    // 6. Checkout & Order Creation without duplicate users
    console.log('\n[6] Checkout Order Creation & Returning User Deduplication');
    const orderRes = await fetch(`${baseUrl}/orders`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Origin: 'http://localhost:3001',
        'x-csrf-token': sessionJar.unsulid_csrf,
        Cookie: formatCookieHeader(sessionJar),
      },
      body: JSON.stringify({
        paymentMethod: 'COD',
        items: [{ productId: 'high-class', quantity: 1 }],
        address: {
          fullName: 'Ananya Verma',
          phone: '9876543210',
          houseBuilding: '402 Velvet Towers',
          streetLocality: 'Athwa Lines',
          city: 'Surat',
          state: 'Gujarat',
          pinCode: '395007',
        },
      }),
    });
    const orderBody = await orderRes.json();
    check(orderRes.status === 201 && orderBody.success === true, 'Customer places COD order after Google login');

    // Returning login with same Google subject ID
    const returningRes = await fetch(`${baseUrl}/auth/google/token`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idToken: 'valid_new_user_token' }),
    });
    const returningBody = await returningRes.json();
    const returningJar = extractCookies(returningRes.headers.getSetCookie());
    check(
      returningBody.isNewUser === false && returningBody.user.id === loginBody.user.id,
      'Returning Google sign-in matches exact same User ID (no duplicate account)'
    );

    if (prisma.isConnected) {
      const dbCount = await prisma.user.count({ where: { googleId: 'google_sub_test_user_9001' } });
      check(dbCount === 1, 'PostgreSQL confirms exactly 1 user record for Google subject ID');
    }

    const myOrdersRes = await fetch(`${baseUrl}/orders`, {
      headers: { Cookie: formatCookieHeader(returningJar) },
    });
    const myOrdersBody = await myOrdersRes.json();
    check(
      Array.isArray(myOrdersBody.orders) &&
        myOrdersBody.orders.some((o) => o.id === orderBody.order.id),
      'Order history preserved across returning Google logins'
    );

    // Returning login linking existing seeded user by verified email without creating duplicate
    const legacyLinkRes = await fetch(`${baseUrl}/auth/google/token`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idToken: 'valid_existing_rajesh_token' }),
    });
    const legacyLinkBody = await legacyLinkRes.json();
    check(
      legacyLinkBody.success === true &&
        legacyLinkBody.user.id === 'usr_rajesh' &&
        legacyLinkBody.isNewUser === false,
      'Existing customer account linked by verified email without duplicate user'
    );

    // 7. Logout & Session Expiry Handling
    console.log('\n[7] Logout & Session Expiry');
    const logoutRes = await fetch(`${baseUrl}/auth/logout`, {
      method: 'POST',
      headers: {
        Origin: 'http://localhost:3001',
        'x-csrf-token': returningJar.unsulid_csrf,
        Cookie: formatCookieHeader(returningJar),
      },
    });
    check(logoutRes.status === 200, 'POST /api/auth/logout succeeds');

    const postLogoutMeRes = await fetch(`${baseUrl}/auth/me`, {
      headers: { Cookie: formatCookieHeader(returningJar) },
    });
    const postLogoutMeBody = await postLogoutMeRes.json();
    check(postLogoutMeBody.authenticated === false, 'Session invalidated after logout');

    // Cleanup synthetic test records from PostgreSQL
    if (prisma.isConnected) {
      await prisma.order.deleteMany({ where: { userId: loginBody.user.id } });
      await prisma.user.deleteMany({ where: { id: loginBody.user.id } });
      await prisma.user.updateMany({
        where: { id: 'usr_rajesh' },
        data: { googleId: null },
      });
    }
  } finally {
    await app.close();
  }

  console.log('\n========================================================');
  console.log(`  GOOGLE AUTH TEST RESULTS: ${passed} PASSED, ${failed} FAILED`);
  console.log('========================================================\n');
  process.exit(failed > 0 ? 1 : 0);
}

runTests().catch((err) => {
  console.error('Fatal test failure:', err);
  process.exit(1);
});
