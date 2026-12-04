import { NextRequest, NextResponse } from 'next/server';

const PRIMARY_HOST = 'unsulid.com';
const CANONICAL_ORIGIN = 'https://unsulid.com';

const NOINDEX_PREFIXES = ['/admin', '/account', '/cart', '/checkout', '/track-order', '/api'];

export function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const hostHeader = (request.headers.get('x-forwarded-host') || request.headers.get('host') || '').toLowerCase();
  const hostname = hostHeader.split(':')[0];

  const isLocal =
    hostname === 'localhost' ||
    hostname === '127.0.0.1' ||
    hostname.startsWith('192.168.');

  // Never redirect /api requests (so proxy rewrites and auth session-exchange stay intact on every host)
  const isApiOrStatic =
    pathname.startsWith('/api') ||
    pathname.startsWith('/_next') ||
    pathname === '/favicon.ico' ||
    pathname === '/robots.txt' ||
    pathname === '/sitemap.xml';

  if (!isLocal && !isApiOrStatic) {
    // Redirect www.unsulid.com and legacy unsulid.vercel.app deployment to canonical https://unsulid.com
    if (hostname === `www.${PRIMARY_HOST}` || hostname === 'unsulid.vercel.app') {
      const targetUrl = new URL(`${pathname}${search}`, CANONICAL_ORIGIN);
      return NextResponse.redirect(targetUrl, 308);
    }
  }

  const response = NextResponse.next();

  // Prevent search indexing on Vercel preview subdomains and non-public utility/account/admin routes
  const isPreviewSubdomain = !isLocal && hostname.endsWith('.vercel.app') && hostname !== 'unsulid.vercel.app';
  const isNoindexRoute = NOINDEX_PREFIXES.some((prefix) => pathname.startsWith(prefix));

  if (isPreviewSubdomain || isNoindexRoute) {
    response.headers.set('X-Robots-Tag', 'noindex, nofollow');
  }

  return response;
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|images/|icon.png|apple-icon.png|favicon.ico).*)'],
};

