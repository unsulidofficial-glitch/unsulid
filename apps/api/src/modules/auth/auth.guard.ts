import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
  ForbiddenException,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import * as crypto from 'crypto';

function validateCsrfForCookieAuth(request: any, usedCookieAuth: boolean) {
  if (!usedCookieAuth) return;

  const method = (request.method || 'GET').toUpperCase();
  if (!['POST', 'PUT', 'PATCH', 'DELETE'].includes(method)) {
    return;
  }

  const origin = request.headers['origin'] as string | undefined;
  const csrfCookie = request.cookies?.unsulid_csrf as string | undefined;
  const csrfHeader = request.headers['x-csrf-token'] as string | undefined;

  // Enforce Origin allowlist when Origin header is present (browser mutating requests)
  if (origin) {
    const isLocalhost = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin);
    const frontendUrls = (process.env.FRONTEND_URL || '')
      .split(',')
      .map((u) => u.trim().replace(/\/$/, ''))
      .filter(Boolean);

    let allowed = isLocalhost || frontendUrls.includes(origin.replace(/\/$/, ''));
    if (!allowed) {
      try {
        const parsed = new URL(origin);
        if (
          parsed.protocol === 'https:' &&
          (parsed.hostname === 'unsulid.com' ||
            parsed.hostname.endsWith('.unsulid.com') ||
            parsed.hostname.endsWith('.vercel.app'))
        ) {
          allowed = true;
        }
      } catch {}
    }

    if (!allowed) {
      throw new ForbiddenException('Origin not permitted for authenticated mutation');
    }

    // Double-submit CSRF check for browser requests when CSRF cookie is present
    if (csrfCookie) {
      const bufA = Buffer.from(csrfCookie);
      const bufB = Buffer.from(csrfHeader || '');
      if (bufA.length !== bufB.length || !crypto.timingSafeEqual(bufA, bufB)) {
        throw new ForbiddenException('Invalid or missing CSRF token');
      }
    }
  }
}

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private readonly authService: AuthService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const { token, fromCookie } = this.extractToken(request);

    if (!token) {
      throw new UnauthorizedException('Authentication required. Please sign in with Google.');
    }

    validateCsrfForCookieAuth(request, fromCookie);

    const user = await this.authService.validateSession(token);
    if (!user) {
      throw new UnauthorizedException('Session expired or invalid. Please sign in again.');
    }

    request.user = user;
    request.sessionToken = token;
    return true;
  }

  private extractToken(request: any): { token: string | null; fromCookie: boolean } {
    // 1. Check HTTP-only cookie
    if (request.cookies && request.cookies.unsulid_session) {
      return { token: request.cookies.unsulid_session, fromCookie: true };
    }

    // 2. Check Bearer Authorization header (for non-browser API clients / tests)
    const authHeader = request.headers['authorization'];
    if (authHeader && authHeader.startsWith('Bearer ')) {
      return { token: authHeader.substring(7), fromCookie: false };
    }

    // 3. Check x-session-token header
    if (request.headers['x-session-token']) {
      return { token: request.headers['x-session-token'], fromCookie: false };
    }

    return { token: null, fromCookie: false };
  }
}

@Injectable()
export class OptionalAuthGuard implements CanActivate {
  constructor(private readonly authService: AuthService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const cookieToken = request.cookies?.unsulid_session;
    const headerToken = request.headers['authorization']?.startsWith('Bearer ')
      ? request.headers['authorization'].substring(7)
      : null;

    const token = cookieToken || headerToken;

    if (token) {
      if (cookieToken && !headerToken) {
        validateCsrfForCookieAuth(request, true);
      }
      const user = await this.authService.validateSession(token);
      if (user) {
        request.user = user;
        request.sessionToken = token;
      }
    }

    return true;
  }
}
