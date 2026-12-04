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

let dynamicNonce = null;
OAuth2Client.prototype.getToken = async function (code) {
  if (code === 'valid_oauth_code_vercel_render') {
    MOCK_TOKENS.oauth_code_id_token = {
      ...MOCK_TOKENS.valid_new_user_token,
      nonce: dynamicNonce,
    };
    return { tokens: { id_token: 'oauth_code_id_token' } };
  }
  throw new Error('Invalid grant');
};

// Load compiled Nest AppModule (register tsconfig paths if needed — dist uses relative or tsconfig-paths)
require(path.resolve(__dirname, '../node_modules/tsconfig-paths')).register({
  baseUrl: path.resolve(__dirname, '../apps/api/dist'),
  paths: { '@/*': ['*'] },
});

const { AppModule } = require(path.resolve(__dirname, '../apps/api/dist/app.module'));
const { PrismaService } = require(path.resolve(__dirname, '../apps/api/dist/database/prisma.service'));
const { DbStoreService } = require(path.resolve(__dirname, '../apps/api/dist/database/db-store.service'));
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
  app.set('trust proxy', 1);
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
  const store = app.get(DbStoreService);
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
      cancelRes.status === 302 &&
        (cancelRes.headers.get('location') || '').includes('auth_error=GOOGLE_AUTH_CANCELLED'),
      'Cancelled Google login redirects with auth_error=GOOGLE_AUTH_CANCELLED'
    );

    const providerErrRes = await fetch(`${baseUrl}/auth/google/callback?error=server_error`, {
      redirect: 'manual',
    });
    check(
      providerErrRes.status === 302 &&
        (providerErrRes.headers.get('location') || '').includes('auth_error=GOOGLE_AUTH_FAILED'),
      'Failed Google OAuth redirects with auth_error=GOOGLE_AUTH_FAILED'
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
        (tamperRes.headers.get('location') || '').includes('auth_error=GOOGLE_AUTH_EXPIRED'),
      'CSRF state mismatch rejected with auth_error=GOOGLE_AUTH_EXPIRED'
    );

    // 2B. Missing Google OAuth configuration returns safe errors and never redirects to Google
    const savedCid = process.env.GOOGLE_CLIENT_ID;
    const savedSecret = process.env.GOOGLE_CLIENT_SECRET;
    process.env.GOOGLE_CLIENT_ID = '';
    process.env.GOOGLE_CLIENT_SECRET = '';

    const uncfgConfig = await (await fetch(`${baseUrl}/auth/config`)).json();
    check(
      uncfgConfig.googleConfigured === false && uncfgConfig.errorCode === 'GOOGLE_AUTH_UNAVAILABLE',
      'GET /api/auth/config reports safe GOOGLE_AUTH_UNAVAILABLE when credentials missing'
    );

    const uncfgApiRes = await fetch(`${baseUrl}/auth/google?redirect=/account`, {
      redirect: 'manual',
      headers: { Accept: 'application/json' },
    });
    const uncfgApiBody = await uncfgApiRes.json();
    check(
      uncfgApiRes.status === 503 &&
        uncfgApiBody.errorCode === 'GOOGLE_AUTH_UNAVAILABLE' &&
        uncfgApiBody.message === 'Google Sign-In is temporarily unavailable. Please try again later.' &&
        !JSON.stringify(uncfgApiBody).includes('GOOGLE_CLIENT_ID') &&
        !JSON.stringify(uncfgApiBody).includes('GOOGLE_CLIENT_SECRET'),
      'GET /api/auth/google (JSON) returns 503 GOOGLE_AUTH_UNAVAILABLE without env/secret leaks'
    );

    const uncfgBrowserRes = await fetch(`${baseUrl}/auth/google?redirect=/account`, {
      redirect: 'manual',
      headers: { Accept: 'text/html' },
    });
    const uncfgLoc = uncfgBrowserRes.headers.get('location') || '';
    check(
      uncfgBrowserRes.status === 302 &&
        !uncfgLoc.includes('accounts.google.com') &&
        uncfgLoc.includes('auth_error=GOOGLE_AUTH_UNAVAILABLE'),
      'GET /api/auth/google (browser) does NOT redirect to Google when unconfigured'
    );

    const uncfgTokenRes = await fetch(`${baseUrl}/auth/google/token`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idToken: 'valid_new_user_token' }),
    });
    const uncfgTokenBody = await uncfgTokenRes.json();
    check(
      uncfgTokenRes.status === 503 &&
        uncfgTokenBody.errorCode === 'GOOGLE_AUTH_UNAVAILABLE' &&
        !JSON.stringify(uncfgTokenBody).includes('GOOGLE_CLIENT'),
      'POST /api/auth/google/token returns safe 503 GOOGLE_AUTH_UNAVAILABLE when unconfigured'
    );

    process.env.GOOGLE_CLIENT_ID = savedCid;
    process.env.GOOGLE_CLIENT_SECRET = savedSecret;

    // 2C. Full Vercel -> Render OAuth Start -> Google -> Render Callback -> Session Exchange -> Vercel Redirect
    console.log('\n[2C] Full Cross-Origin OAuth Flow (Vercel <-> Render Proxy Simulation)');
    const prevCb = process.env.GOOGLE_CALLBACK_URL;
    const prevFe = process.env.FRONTEND_URL;
    process.env.GOOGLE_CALLBACK_URL = 'https://unsulid.onrender.com/api/auth/google/callback';
    process.env.FRONTEND_URL = 'https://unsulid.vercel.app';

    const prodCfg = await (await fetch(`${baseUrl}/auth/config`)).json();
    check(
      prodCfg.oauthStartUrl === 'https://unsulid.onrender.com/api/auth/google',
      'GET /api/auth/config returns oauthStartUrl on Render callback origin'
    );

    const renderStartRes = await fetch(`${baseUrl}/auth/google?redirect=/account/profile`, {
      redirect: 'manual',
      headers: {
        Host: 'unsulid.onrender.com',
        'X-Forwarded-Proto': 'https',
        Referer: 'https://unsulid.vercel.app/account/profile',
      },
    });
    const renderStartLoc = renderStartRes.headers.get('location') || '';
    const renderSetCookies = renderStartRes.headers.getSetCookie();
    const renderStateCookieRaw = renderSetCookies.find((c) => c.startsWith('unsulid_oauth_state=')) || '';
    const renderOAuthJar = extractCookies(renderSetCookies);
    const parsedGoogleUrl = new URL(renderStartLoc);
    const issuedState = parsedGoogleUrl.searchParams.get('state');
    dynamicNonce = parsedGoogleUrl.searchParams.get('nonce');

    check(
      renderStartRes.status === 302 &&
        renderStateCookieRaw.includes('HttpOnly') &&
        renderStateCookieRaw.includes('Secure') &&
        renderStateCookieRaw.includes('SameSite=Lax'),
      'Render OAuth start issues HttpOnly; Secure; SameSite=Lax state cookie under reverse proxy'
    );

    const renderCbRes = await fetch(
      `${baseUrl}/auth/google/callback?code=valid_oauth_code_vercel_render&state=${issuedState}`,
      {
        redirect: 'manual',
        headers: {
          Host: 'unsulid.onrender.com',
          'X-Forwarded-Proto': 'https',
          Cookie: formatCookieHeader(renderOAuthJar),
        },
      }
    );
    const renderCbLoc = renderCbRes.headers.get('location') || '';
    check(
      renderCbRes.status === 302 &&
        renderCbLoc.startsWith('https://unsulid.vercel.app/api/auth/session-exchange?'),
      'Render callback validates state and redirects to Vercel session-exchange handoff'
    );

    // State replay attempt must fail
    const replayCbRes = await fetch(
      `${baseUrl}/auth/google/callback?code=valid_oauth_code_vercel_render&state=${issuedState}`,
      {
        redirect: 'manual',
        headers: {
          Host: 'unsulid.onrender.com',
          'X-Forwarded-Proto': 'https',
          Cookie: formatCookieHeader(renderOAuthJar),
        },
      }
    );
    check(
      replayCbRes.status === 302 &&
        (replayCbRes.headers.get('location') || '').includes('auth_error=GOOGLE_AUTH_EXPIRED'),
      'Replayed OAuth state cookie is rejected (single-use enforcement)'
    );

    const exchangeParsed = new URL(renderCbLoc);
    const handoffCode = exchangeParsed.searchParams.get('code');
    const exchangeRes = await fetch(
      `${baseUrl}/auth/session-exchange?code=${handoffCode}&redirect=${encodeURIComponent(
        exchangeParsed.searchParams.get('redirect') || '/account/profile'
      )}&setup=${exchangeParsed.searchParams.get('setup') || ''}`,
      {
        redirect: 'manual',
        headers: {
          'X-Forwarded-Host': 'unsulid.vercel.app',
          'X-Forwarded-Proto': 'https',
        },
      }
    );
    const exchangeLoc = exchangeRes.headers.get('location') || '';
    const vercelCookies = extractCookies(exchangeRes.headers.getSetCookie());
    check(
      exchangeRes.status === 302 &&
        exchangeLoc === 'https://unsulid.vercel.app/account/profile?auth=success&setup=1' &&
        Boolean(vercelCookies.unsulid_session) &&
        Boolean(vercelCookies.unsulid_csrf),
      'Vercel session-exchange sets first-party HttpOnly session cookie and redirects to Vercel profile'
    );

    // Handoff code cannot be reused
    const reuseExchangeRes = await fetch(
      `${baseUrl}/auth/session-exchange?code=${handoffCode}&redirect=/account/profile`,
      { redirect: 'manual' }
    );
    check(
      reuseExchangeRes.status === 302 &&
        (reuseExchangeRes.headers.get('location') || '').includes('auth_error=GOOGLE_AUTH_EXPIRED'),
      'Single-use handoff code cannot be replayed'
    );

    // Clean up test user created during OAuth code flow (both Prisma DB and fallback store)
    if (prisma.isConnected) {
      await prisma.user.deleteMany({ where: { googleId: 'google_sub_test_user_9001' } });
    }
    store.users = store.users.filter((u) => u.googleId !== 'google_sub_test_user_9001' && u.email !== 'ananya.test@example.com');
    process.env.GOOGLE_CALLBACK_URL = prevCb;
    process.env.FRONTEND_URL = prevFe;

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
