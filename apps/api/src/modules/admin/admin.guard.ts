import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
  ForbiddenException,
  SetMetadata,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { DbStoreService } from '@/database/db-store.service';
import * as crypto from 'crypto';

export const ROLES_KEY = 'roles';
export const Roles = (...roles: string[]) => SetMetadata(ROLES_KEY, roles);

function getAdminSigningSecret(): string {
  return (
    process.env.ADMIN_SESSION_SECRET ||
    process.env.JWT_SECRET ||
    process.env.SESSION_SECRET ||
    'unsulid_admin_persistent_secret_2026'
  );
}

export function verifySignedAdminToken(token: string): { sub: string; email: string; exp: number } | null {
  if (!token || !token.startsWith('adm_v2_')) return null;
  const raw = token.slice('adm_v2_'.length);
  const dotIdx = raw.indexOf('.');
  if (dotIdx <= 0) return null;
  const payloadB64 = raw.slice(0, dotIdx);
  const sigB64 = raw.slice(dotIdx + 1);
  if (!payloadB64 || !sigB64) return null;

  const expectedSig = crypto
    .createHmac('sha256', getAdminSigningSecret())
    .update(payloadB64)
    .digest('base64url');

  try {
    const a = Buffer.from(sigB64);
    const b = Buffer.from(expectedSig);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      return null;
    }
    const payload = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8'));
    if (!payload?.sub || !payload?.exp || Date.now() > Number(payload.exp)) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

@Injectable()
export class AdminGuard implements CanActivate {
  constructor(
    private readonly store: DbStoreService,
    private readonly reflector: Reflector
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const token = this.extractToken(request);

    if (!token) {
      throw new UnauthorizedException('Admin authentication required');
    }

    if (this.store.revokedAdminTokens.has(token)) {
      throw new UnauthorizedException('Admin session revoked or logged out');
    }

    // Verify either signed persistent HMAC token or in-memory session
    let userId: string | null = null;
    const signedPayload = verifySignedAdminToken(token);
    if (signedPayload) {
      userId = signedPayload.sub;
    } else {
      const session = this.store.sessions.find(
        (s) => s.token === token && s.expiresAt.getTime() > Date.now()
      );
      if (session) {
        userId = session.userId;
      }
    }

    if (!userId) {
      throw new UnauthorizedException('Invalid or expired admin session');
    }

    const admin = this.store.adminUsers.find((a) => a.id === userId && a.isActive);
    if (!admin) {
      throw new UnauthorizedException('Admin user not found or deactivated');
    }

    request.admin = admin;

    // Check Role permissions
    const requiredRoles = this.reflector.getAllAndOverride<string[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (!requiredRoles || requiredRoles.length === 0) {
      return true;
    }

    // Super Admin has all privileges
    if (admin.role === 'SUPER_ADMIN') {
      return true;
    }

    if (!requiredRoles.includes(admin.role)) {
      throw new ForbiddenException(
        `Access denied. Role '${admin.role}' lacks permission for this action.`
      );
    }

    return true;
  }

  private extractToken(request: any): string | null {
    if (request.cookies && request.cookies.unsulid_admin_token) {
      return request.cookies.unsulid_admin_token;
    }

    const authHeader = request.headers['authorization'];
    if (authHeader && authHeader.startsWith('Bearer ')) {
      return authHeader.substring(7);
    }

    if (request.headers['x-admin-token']) {
      return request.headers['x-admin-token'];
    }

    if (request.headers['x-session-token']) {
      return request.headers['x-session-token'];
    }

    if (request.query?.token && typeof request.query.token === 'string') {
      return request.query.token;
    }

    return null;
  }
}

