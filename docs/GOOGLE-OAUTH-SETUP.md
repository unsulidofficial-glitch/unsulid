# UNSULID® Google Sign-In (OAuth 2.0) Setup Guide

Phone OTP authentication has been replaced with **Google Sign-In (OAuth 2.0 + Backend ID Token Verification)**. Follow these steps to configure Google Cloud credentials for local development and production.

---

## 1. Create a Google Cloud OAuth 2.0 Client

1. Go to **[Google Cloud Console](https://console.cloud.google.com/)**.
2. Create or select your project (e.g., `UNSULID Fragrances`).
3. Navigate to **APIs & Services → OAuth consent screen**:
   - Select **External** (for public customers) and click **Create**.
   - Fill in **App name**: `UNSULID Fine Fragrances`.
   - Add **User support email** and **Developer contact email**.
   - Under **Scopes**, add `openid`, `.../auth/userinfo.email`, and `.../auth/userinfo.profile`.
   - While testing, add test customer Gmail addresses under **Test users**, or click **Publish App** for public access.
4. Navigate to **APIs & Services → Credentials → Create Credentials → OAuth client ID**:
   - Application type: **Web application**
   - Name: `UNSULID Web Storefront`

---

## 2. Configure Authorized JavaScript Origins & Redirect URIs

### Local Development (`http://localhost:3001`)
- **Authorized JavaScript origins:**
  - `http://localhost:3001`
  - `http://localhost:3000`
- **Authorized redirect URIs:**
  - `http://localhost:3001/api/auth/google/callback`

### Production (Vercel Frontend + Render Backend)
- **Authorized JavaScript origins:**
  - `https://your-unsulid-storefront.vercel.app`
- **Authorized redirect URIs:**
  - `https://your-unsulid-storefront.vercel.app/api/auth/google/callback`

> Because `apps/web/next.config.mjs` proxies `/api/*` directly to the NestJS backend, routing the Google callback through the storefront origin (`https://your-unsulid-storefront.vercel.app/api/auth/google/callback`) ensures the HTTP-only `unsulid_session` cookie is set as a first-party cookie.

---

## 3. Configure Backend Environment Variables

Keep `GOOGLE_CLIENT_SECRET` and `SESSION_SECRET` strictly on the backend (`apps/api` / Render environment variables). Never place secrets in `apps/web` or `NEXT_PUBLIC_*` variables.

```env
GOOGLE_CLIENT_ID="your-google-client-id.apps.googleusercontent.com"
GOOGLE_CLIENT_SECRET="your-google-client-secret"
GOOGLE_CALLBACK_URL="http://localhost:3001/api/auth/google/callback"
FRONTEND_URL="http://localhost:3001"
SESSION_SECRET="your_long_random_session_secret"
```

In production (Render):
- Set `FRONTEND_URL` = `https://your-unsulid-storefront.vercel.app`
- Set `GOOGLE_CALLBACK_URL` = `https://your-unsulid-storefront.vercel.app/api/auth/google/callback`
- Set `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` from Google Cloud Console.
