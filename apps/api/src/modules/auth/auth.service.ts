import {
  Injectable,
  BadRequestException,
  UnauthorizedException,
  ServiceUnavailableException,
  Logger,
} from '@nestjs/common';
import { OAuth2Client, TokenPayload } from 'google-auth-library';
import { DbStoreService, UserRecord } from '@/database/db-store.service';
import { PrismaService } from '@/database/prisma.service';
import { UpdateProfileDto } from './auth.dto';
import * as crypto from 'crypto';

export interface VerifiedGoogleIdentity {
  googleId: string;
  email: string;
  name?: string;
  avatarUrl?: string;
}

interface OAuthStatePayload {
  state: string;
  nonce: string;
  redirect: string;
  frontendOrigin: string;
  exp: number;
}

interface PendingSessionHandoff {
  sessionToken: string;
  frontendOrigin: string;
  finalRedirect: string;
  isSetup: boolean;
  expiresAt: number;
}

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);
  private readonly usedStates = new Map<string, number>();
  private readonly pendingHandoffs = new Map<string, PendingSessionHandoff>();

  constructor(
    private readonly store: DbStoreService,
    private readonly prisma: PrismaService
  ) {
    this.logger.log(
      `🔐 Google OAuth status — configured: ${this.isGoogleOAuthConfigured()}, clientIdPresent: ${this.isGoogleClientIdConfigured()}, callbackUrl: ${this.getGoogleCallbackUrl()}`
    );
  }

  private getGoogleClientId(): string {
    return (process.env.GOOGLE_CLIENT_ID || '').trim();
  }

  private getGoogleClientSecret(): string {
    return (process.env.GOOGLE_CLIENT_SECRET || '').trim();
  }

  getGoogleCallbackUrl(): string {
    return (
      process.env.GOOGLE_CALLBACK_URL?.trim() ||
      `${(process.env.BACKEND_URL || 'http://localhost:3000').replace(/\/$/, '')}/api/auth/google/callback`
    );
  }

  getGoogleCallbackOrigin(): string {
    try {
      return new URL(this.getGoogleCallbackUrl()).origin;
    } catch {
      return 'http://localhost:3000';
    }
  }

  /**
   * Returns the OAuth initiation endpoint on the exact same origin as GOOGLE_CALLBACK_URL
   * so the unsulid_oauth_state cookie is guaranteed to be set and read on the same host.
   */
  getOAuthStartUrl(): string {
    try {
      const cb = new URL(this.getGoogleCallbackUrl());
      return new URL('/api/auth/google', cb.origin).toString();
    } catch {
      return '/api/auth/google';
    }
  }

  private getSigningSecret(): string {
    return (
      process.env.SESSION_SECRET ||
      process.env.JWT_SECRET ||
      'unsulid_dev_oauth_state_secret_key'
    );
  }

  isGoogleOAuthConfigured(): boolean {
    const id = this.getGoogleClientId();
    const secret = this.getGoogleClientSecret();
    return Boolean(
      id &&
        secret &&
        !id.includes('your-google-client-id') &&
        !secret.includes('your-google-client-secret')
    );
  }

  isGoogleClientIdConfigured(): boolean {
    const id = this.getGoogleClientId();
    return Boolean(id && !id.includes('your-google-client-id'));
  }

  private createOAuthClient(): OAuth2Client {
    return new OAuth2Client(
      this.getGoogleClientId(),
      this.getGoogleClientSecret(),
      this.getGoogleCallbackUrl()
    );
  }

  /**
   * Validates and restricts post-login redirects to safe same-origin relative paths.
   */
  sanitizeRedirectPath(redirect?: string): string {
    if (!redirect || typeof redirect !== 'string') {
      return '/account';
    }
    const trimmed = redirect.trim();
    // Only allow safe relative paths starting with a single slash (prevent //evil.com or http://)
    if (!trimmed.startsWith('/') || trimmed.startsWith('//') || trimmed.includes('\\')) {
      return '/account';
    }
    return trimmed;
  }

  getAllowedFrontendBaseUrl(reqHost?: string): string {
    const allowedList = (process.env.FRONTEND_URL || 'https://unsulid.com,http://localhost:3001')
      .split(',')
      .map((u) => u.trim().replace(/\/$/, ''))
      .filter(Boolean);

    if (reqHost) {
      const cleanHost = reqHost.split(',')[0].trim();
      if (/^(localhost|127\.0\.0\.1)(:\d+)?$/i.test(cleanHost)) {
        return `http://${cleanHost}`;
      }
      if (cleanHost === 'unsulid.com' || cleanHost.endsWith('.unsulid.com')) {
        return `https://${cleanHost}`;
      }
      if (cleanHost.endsWith('.vercel.app')) {
        return `https://${cleanHost}`;
      }
      for (const allowed of allowedList) {
        try {
          const parsed = new URL(allowed);
          if (parsed.host === cleanHost) {
            return `${parsed.protocol}//${parsed.host}`;
          }
        } catch {}
      }
    }

    if (process.env.NODE_ENV === 'production') {
      return 'https://unsulid.com';
    }

    for (const candidate of allowedList) {
      try {
        const parsed = new URL(candidate);
        return `${parsed.protocol}//${parsed.host}`;
      } catch {}
    }

    return 'http://localhost:3001';
  }

  isAllowedFrontendOrigin(origin: string): boolean {
    try {
      const parsed = new URL(origin);
      if (/^(localhost|127\.0\.0\.1)(:\d+)?$/i.test(parsed.host) && parsed.protocol === 'http:') {
        return true;
      }
      if (
        parsed.protocol === 'https:' &&
        (parsed.hostname === 'unsulid.com' ||
          parsed.hostname.endsWith('.unsulid.com') ||
          parsed.hostname.endsWith('.vercel.app'))
      ) {
        return true;
      }
      const allowedList = (process.env.FRONTEND_URL || '')
        .split(',')
        .map((u) => u.trim().replace(/\/$/, ''))
        .filter(Boolean);
      for (const allowed of allowedList) {
        try {
          const allowedUrl = new URL(allowed);
          if (allowedUrl.origin === parsed.origin) {
            return true;
          }
        } catch {}
      }
    } catch {}
    return false;
  }

  resolveFrontendOrigin(candidates: (string | undefined)[]): string {
    for (const raw of candidates) {
      if (!raw) continue;
      try {
        const parsed = new URL(raw);
        if (this.isAllowedFrontendOrigin(parsed.origin)) {
          return parsed.origin;
        }
      } catch {}
    }
    return this.getAllowedFrontendBaseUrl();
  }

  /**
   * Generates a Google OAuth 2.0 consent URL with HMAC-signed CSRF state and nonce.
   */
  getGoogleAuthorizationRequest(
    redirect?: string,
    frontendOrigin?: string
  ): {
    url: string;
    signedStateCookie: string;
    safeRedirect: string;
  } {
    const safeRedirect = this.sanitizeRedirectPath(redirect);
    const resolvedFrontendOrigin =
      frontendOrigin && this.isAllowedFrontendOrigin(frontendOrigin)
        ? frontendOrigin
        : this.getAllowedFrontendBaseUrl();

    if (!this.isGoogleOAuthConfigured()) {
      this.logger.error(
        'Google OAuth start failed: Google OAuth client credentials are missing or still set to placeholders.'
      );
      throw new ServiceUnavailableException({
        success: false,
        errorCode: 'GOOGLE_AUTH_UNAVAILABLE',
        message: 'Google Sign-In is temporarily unavailable. Please try again later.',
      });
    }

    const state = crypto.randomBytes(32).toString('hex');
    const nonce = crypto.randomBytes(32).toString('hex');
    const payload: OAuthStatePayload = {
      state,
      nonce,
      redirect: safeRedirect,
      frontendOrigin: resolvedFrontendOrigin,
      exp: Date.now() + 10 * 60 * 1000, // 10 minutes
    };

    const encoded = Buffer.from(JSON.stringify(payload)).toString('base64url');
    const sig = crypto
      .createHmac('sha256', this.getSigningSecret())
      .update(encoded)
      .digest('base64url');

    const signedStateCookie = `${encoded}.${sig}`;

    const client = this.createOAuthClient();
    const url = client.generateAuthUrl({
      access_type: 'online',
      scope: ['openid', 'email', 'profile'],
      state,
      nonce,
      prompt: 'select_account',
    });

    return { url, signedStateCookie, safeRedirect };
  }

  /**
   * Verifies the HMAC-signed OAuth state cookie against the callback state query parameter
   * and prevents replay of already-consumed states.
   */
  verifySignedOAuthState(
    cookieValue?: string,
    queryState?: string
  ): OAuthStatePayload | null {
    if (!cookieValue || !queryState) return null;

    const parts = cookieValue.split('.');
    if (parts.length !== 2) return null;

    const [encoded, providedSig] = parts;
    const expectedSig = crypto
      .createHmac('sha256', this.getSigningSecret())
      .update(encoded)
      .digest('base64url');

    const sigBufA = Buffer.from(providedSig);
    const sigBufB = Buffer.from(expectedSig);
    if (sigBufA.length !== sigBufB.length || !crypto.timingSafeEqual(sigBufA, sigBufB)) {
      return null;
    }

    try {
      const payload = JSON.parse(
        Buffer.from(encoded, 'base64url').toString('utf8')
      ) as OAuthStatePayload;

      if (!payload.exp || payload.exp < Date.now()) {
        return null;
      }

      const stateBufA = Buffer.from(payload.state || '');
      const stateBufB = Buffer.from(queryState || '');
      if (stateBufA.length !== stateBufB.length || !crypto.timingSafeEqual(stateBufA, stateBufB)) {
        return null;
      }

      // Prevent state replay
      const now = Date.now();
      for (const [k, exp] of this.usedStates.entries()) {
        if (exp < now) this.usedStates.delete(k);
      }
      const stateDigest = crypto.createHash('sha256').update(payload.state).digest('hex');
      if (this.usedStates.has(stateDigest)) {
        return null;
      }
      this.usedStates.set(stateDigest, payload.exp);

      payload.redirect = this.sanitizeRedirectPath(payload.redirect);
      if (!payload.frontendOrigin || !this.isAllowedFrontendOrigin(payload.frontendOrigin)) {
        payload.frontendOrigin = this.getAllowedFrontendBaseUrl();
      }
      return payload;
    } catch {
      return null;
    }
  }

  /**
   * Creates a single-use, 60-second opaque code to transfer the authenticated session
   * as a first-party HTTP-only cookie to the frontend origin after Render OAuth callback.
   */
  createSessionHandoff(
    sessionToken: string,
    frontendOrigin: string,
    finalRedirect: string,
    isSetup: boolean,
  ): string {
    const now = Date.now();
    for (const [code, entry] of this.pendingHandoffs.entries()) {
      if (entry.expiresAt < now) this.pendingHandoffs.delete(code);
    }
    const code = crypto.randomBytes(32).toString('hex');
    this.pendingHandoffs.set(code, {
      sessionToken,
      frontendOrigin,
      finalRedirect: this.sanitizeRedirectPath(finalRedirect),
      isSetup,
      expiresAt: now + 60 * 1000, // 60 seconds
    });
    return code;
  }

  async consumeSessionHandoff(code?: string): Promise<PendingSessionHandoff | null> {
    if (!code) return null;
    const entry = this.pendingHandoffs.get(code);
    this.pendingHandoffs.delete(code); // single-use
    if (!entry || entry.expiresAt < Date.now()) {
      return null;
    }
    const user = await this.validateSession(entry.sessionToken);
    if (!user) return null;
    return entry;
  }

  /**
   * Exchanges Google OAuth authorization code on the backend and verifies the Google ID token.
   */
  async authenticateWithGoogleCode(
    code: string,
    expectedNonce?: string,
    userAgent?: string,
    ipAddress?: string
  ) {
    if (!this.isGoogleOAuthConfigured()) {
      this.logger.error(
        'Google OAuth callback aborted: Google OAuth client credentials are missing or placeholders.'
      );
      throw new ServiceUnavailableException({
        success: false,
        errorCode: 'GOOGLE_AUTH_UNAVAILABLE',
        message: 'Google Sign-In is temporarily unavailable. Please try again later.',
      });
    }

    const client = this.createOAuthClient();
    let idToken: string | null | undefined;
    try {
      const { tokens } = await client.getToken(code);
      idToken = tokens.id_token;
    } catch (err: any) {
      this.logger.warn(`Google token exchange failed: ${err?.message || 'unknown error'}`);
      throw new UnauthorizedException({
        success: false,
        errorCode: 'GOOGLE_AUTH_FAILED',
        message: 'We could not sign you in with Google. Please try again.',
      });
    }

    if (!idToken) {
      this.logger.warn('Google token exchange returned no id_token.');
      throw new UnauthorizedException({
        success: false,
        errorCode: 'GOOGLE_AUTH_FAILED',
        message: 'We could not sign you in with Google. Please try again.',
      });
    }

    const identity = await this.verifyGoogleIdToken(idToken, expectedNonce);
    return this.signInVerifiedGoogleUser(identity, userAgent, ipAddress);
  }

  /**
   * Cryptographically verifies a Google ID token on the backend using Google's public keys.
   * Never trusts profile fields submitted directly by the frontend.
   */
  async verifyGoogleIdToken(
    idToken: string,
    expectedNonce?: string
  ): Promise<VerifiedGoogleIdentity> {
    const clientId = this.getGoogleClientId();
    if (!this.isGoogleClientIdConfigured()) {
      this.logger.error(
        'Google ID token verification aborted: Google Client ID is missing or placeholder.'
      );
      throw new ServiceUnavailableException({
        success: false,
        errorCode: 'GOOGLE_AUTH_UNAVAILABLE',
        message: 'Google Sign-In is temporarily unavailable. Please try again later.',
      });
    }

    const client = new OAuth2Client(clientId);
    let payload: TokenPayload | undefined;

    try {
      const ticket = await client.verifyIdToken({
        idToken,
        audience: clientId,
      });
      payload = ticket.getPayload();
    } catch (err: any) {
      this.logger.warn(`Invalid Google ID token: ${err?.message || 'verification failed'}`);
      throw new UnauthorizedException({
        success: false,
        errorCode: 'GOOGLE_AUTH_FAILED',
        message: 'We could not verify your Google sign-in. Please try again.',
      });
    }

    if (!payload || !payload.sub || !payload.email) {
      this.logger.warn('Verified Google token payload missing required sub or email claims.');
      throw new UnauthorizedException({
        success: false,
        errorCode: 'GOOGLE_AUTH_FAILED',
        message: 'We could not verify your Google sign-in. Please try again.',
      });
    }

    const validIssuers = ['accounts.google.com', 'https://accounts.google.com'];
    if (!payload.iss || !validIssuers.includes(payload.iss)) {
      this.logger.warn(`Google token rejected due to unexpected issuer: ${payload.iss}`);
      throw new UnauthorizedException({
        success: false,
        errorCode: 'GOOGLE_AUTH_FAILED',
        message: 'We could not verify your Google sign-in. Please try again.',
      });
    }

    if (!payload.email_verified) {
      this.logger.warn('Google sign-in rejected because Google account email is not verified.');
      throw new UnauthorizedException({
        success: false,
        errorCode: 'GOOGLE_AUTH_FAILED',
        message: 'Please use a verified Google account to sign in.',
      });
    }

    if (expectedNonce && payload.nonce !== expectedNonce) {
      this.logger.warn('Google ID token nonce mismatch detected.');
      throw new UnauthorizedException({
        success: false,
        errorCode: 'GOOGLE_AUTH_EXPIRED',
        message: 'Your sign-in session expired. Please try again.',
      });
    }

    return {
      googleId: payload.sub,
      email: payload.email.toLowerCase().trim(),
      name: payload.name?.trim(),
      avatarUrl: payload.picture?.trim(),
    };
  }

  async authenticateWithGoogleIdToken(
    idToken: string,
    userAgent?: string,
    ipAddress?: string
  ) {
    const identity = await this.verifyGoogleIdToken(idToken);
    return this.signInVerifiedGoogleUser(identity, userAgent, ipAddress);
  }

  /**
   * Finds an existing customer by verified Google subject ID (`sub`) or verified email
   * (to preserve historical orders without duplicates), or creates a new customer record.
   */
  async signInVerifiedGoogleUser(
    identity: VerifiedGoogleIdentity,
    userAgent?: string,
    ipAddress?: string
  ) {
    const now = new Date();
    let userRecord: UserRecord | undefined;
    let isNewUser = false;

    if (this.prisma.isConnected) {
      // 1. Primary lookup: Google's verified unique subject ID
      let dbUser = await this.prisma.withRetry(() =>
        this.prisma.user.findUnique({
          where: { googleId: identity.googleId },
        })
      );

      // 2. Fallback lookup by verified email to link existing customer accounts & preserve orders
      if (!dbUser && identity.email) {
        dbUser = await this.prisma.withRetry(() =>
          this.prisma.user.findFirst({
            where: {
              email: { equals: identity.email, mode: 'insensitive' },
            },
          })
        );
      }

      if (dbUser) {
        if (dbUser.isBlocked) {
          throw new UnauthorizedException({
            success: false,
            errorCode: 'ACCOUNT_RESTRICTED',
            message: 'This account has been restricted. Please contact UNSULID support.',
          });
        }

        dbUser = await this.prisma.withRetry(() =>
          this.prisma.user.update({
            where: { id: dbUser!.id },
            data: {
              googleId: identity.googleId,
              email: identity.email,
              name: dbUser!.name || identity.name || null,
              avatarUrl: identity.avatarUrl || dbUser!.avatarUrl || null,
            },
          })
        );
      } else {
        isNewUser = true;
        dbUser = await this.prisma.withRetry(() =>
          this.prisma.user.create({
            data: {
              id: 'usr_' + crypto.randomUUID(),
              googleId: identity.googleId,
              email: identity.email,
              name: identity.name || null,
              avatarUrl: identity.avatarUrl || null,
            },
          })
        );
        this.logger.log(`✨ Created new Google customer account for ${identity.email}`);
      }

      userRecord = this.mapPrismaUser(dbUser);
      this.upsertStoreUser(userRecord);
    } else {
      // Fallback in-memory mode if DB is disconnected
      userRecord = this.store.users.find((u) => u.googleId === identity.googleId);
      if (!userRecord && identity.email) {
        userRecord = this.store.users.find(
          (u) => u.email && u.email.toLowerCase() === identity.email.toLowerCase()
        );
      }

      if (userRecord) {
        if (userRecord.isBlocked) {
          throw new UnauthorizedException({
            success: false,
            errorCode: 'ACCOUNT_RESTRICTED',
            message: 'This account has been restricted. Please contact UNSULID support.',
          });
        }
        userRecord.googleId = identity.googleId;
        userRecord.email = identity.email;
        if (!userRecord.name && identity.name) userRecord.name = identity.name;
        if (identity.avatarUrl) userRecord.avatarUrl = identity.avatarUrl;
        userRecord.updatedAt = now;
      } else {
        isNewUser = true;
        userRecord = {
          id: 'usr_' + crypto.randomUUID(),
          googleId: identity.googleId,
          email: identity.email,
          name: identity.name,
          avatarUrl: identity.avatarUrl,
          isBlocked: false,
          createdAt: now,
          updatedAt: now,
        };
        this.store.users.push(userRecord);
        this.logger.log(`✨ Created new Google customer account for ${identity.email}`);
      }
    }

    const token = await this.createSession(userRecord.id, userAgent, ipAddress);

    return {
      success: true,
      message: 'Signed in with Google successfully',
      isNewUser,
      token,
      user: this.sanitizeUser(userRecord),
    };
  }

  async createSession(
    userId: string,
    userAgent?: string,
    ipAddress?: string
  ): Promise<string> {
    const token = 'sess_' + crypto.randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // 30 days

    if (this.prisma.isConnected) {
      await this.prisma.userSession.create({
        data: {
          userId,
          token,
          userAgent: userAgent?.slice(0, 255) || null,
          ipAddress: ipAddress?.slice(0, 64) || null,
          expiresAt,
        },
      });
    }

    this.store.sessions.push({
      token,
      userId,
      expiresAt,
    });

    return token;
  }

  async validateSession(token: string): Promise<UserRecord | null> {
    if (!token) return null;
    const now = new Date();

    if (this.prisma.isConnected) {
      try {
        const dbSession = await this.prisma.withRetry(() =>
          this.prisma.userSession.findUnique({
            where: { token },
            include: { user: true },
          })
        );

        if (!dbSession) return null;

        if (dbSession.expiresAt <= now) {
          await this.prisma.userSession.delete({ where: { id: dbSession.id } }).catch(() => {});
          this.store.sessions = this.store.sessions.filter((s) => s.token !== token);
          return null;
        }

        if (!dbSession.user || dbSession.user.isBlocked) {
          return null;
        }

        const mapped = this.mapPrismaUser(dbSession.user);
        this.upsertStoreUser(mapped);
        return mapped;
      } catch (err: any) {
        this.logger.warn(`Session validation DB lookup warning: ${err.message}`);
      }
    }

    const session = this.store.sessions.find((s) => s.token === token);
    if (!session) return null;

    if (session.expiresAt <= now) {
      this.store.sessions = this.store.sessions.filter((s) => s.token !== token);
      return null;
    }

    const user = this.store.users.find((u) => u.id === session.userId && !u.isBlocked);
    return user || null;
  }

  async logout(token: string) {
    if (this.prisma.isConnected) {
      await this.prisma.userSession.deleteMany({ where: { token } }).catch(() => {});
    }
    this.store.sessions = this.store.sessions.filter((s) => s.token !== token);
    return { success: true, message: 'Logged out successfully' };
  }

  normalizeOptionalPhone(rawPhone?: string): string | null {
    if (!rawPhone || !rawPhone.trim()) return null;
    const cleaned = rawPhone.replace(/[\s\-\+]/g, '');
    if (/^91[6789]\d{9}$/.test(cleaned)) {
      return '+' + cleaned;
    }
    if (/^[6789]\d{9}$/.test(cleaned)) {
      return '+91' + cleaned;
    }
    throw new BadRequestException('Please enter a valid 10-digit Indian mobile number');
  }

  async updateProfile(userId: string, dto: UpdateProfileDto) {
    const normalizedPhone =
      dto.phone !== undefined ? this.normalizeOptionalPhone(dto.phone) : undefined;
    const normalizedPin =
      dto.pinCode !== undefined ? dto.pinCode.trim() || null : undefined;

    if (this.prisma.isConnected) {
      const existing = await this.prisma.user.findUnique({ where: { id: userId } });
      if (!existing) {
        throw new UnauthorizedException('Customer not found');
      }

      const updated = await this.prisma.user.update({
        where: { id: userId },
        data: {
          ...(dto.name !== undefined ? { name: dto.name.trim() || null } : {}),
          ...(normalizedPhone !== undefined ? { phone: normalizedPhone } : {}),
          ...(dto.address !== undefined ? { address: dto.address.trim() || null } : {}),
          ...(dto.city !== undefined ? { city: dto.city.trim() || null } : {}),
          ...(dto.state !== undefined ? { state: dto.state.trim() || null } : {}),
          ...(normalizedPin !== undefined ? { pinCode: normalizedPin } : {}),
        },
      });

      const mapped = this.mapPrismaUser(updated);
      this.upsertStoreUser(mapped);

      return {
        success: true,
        message: 'Profile updated successfully',
        user: this.sanitizeUser(mapped),
      };
    }

    const user = this.store.users.find((u) => u.id === userId);
    if (!user) {
      throw new UnauthorizedException('Customer not found');
    }

    if (dto.name !== undefined) user.name = dto.name.trim() || undefined;
    if (normalizedPhone !== undefined) user.phone = normalizedPhone || undefined;
    if (dto.address !== undefined) user.address = dto.address.trim() || undefined;
    if (dto.city !== undefined) user.city = dto.city.trim() || undefined;
    if (dto.state !== undefined) user.state = dto.state.trim() || undefined;
    if (normalizedPin !== undefined) user.pinCode = normalizedPin || undefined;
    user.updatedAt = new Date();

    return {
      success: true,
      message: 'Profile updated successfully',
      user: this.sanitizeUser(user),
    };
  }

  sanitizeUser(user: UserRecord) {
    return {
      id: user.id,
      email: user.email || null,
      name: user.name || null,
      avatarUrl: user.avatarUrl || null,
      phone: user.phone || null,
      address: user.address || null,
      city: user.city || null,
      state: user.state || null,
      pinCode: user.pinCode || null,
      createdAt: user.createdAt,
    };
  }

  private mapPrismaUser(u: any): UserRecord {
    return {
      id: u.id,
      googleId: u.googleId ?? undefined,
      email: u.email ?? undefined,
      name: u.name ?? undefined,
      avatarUrl: u.avatarUrl ?? undefined,
      phone: u.phone ?? undefined,
      address: u.address ?? undefined,
      city: u.city ?? undefined,
      state: u.state ?? undefined,
      pinCode: u.pinCode ?? undefined,
      isBlocked: u.isBlocked,
      createdAt: u.createdAt,
      updatedAt: u.updatedAt,
    };
  }

  private upsertStoreUser(user: UserRecord) {
    const idx = this.store.users.findIndex((u) => u.id === user.id);
    if (idx > -1) {
      this.store.users[idx] = user;
    } else {
      this.store.users.unshift(user);
    }
  }
}
