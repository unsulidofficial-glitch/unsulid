import {
  Controller,
  Post,
  Get,
  Put,
  Body,
  Query,
  Req,
  Res,
  UseGuards,
  HttpCode,
  HttpStatus,
  HttpException,
  Logger,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { GoogleTokenDto, UpdateProfileDto } from './auth.dto';
import { AuthGuard } from './auth.guard';
import { Response, Request } from 'express';
import * as crypto from 'crypto';

@Controller('auth')
export class AuthController {
  private readonly logger = new Logger(AuthController.name);

  constructor(private readonly authService: AuthService) {}

  private isHttpsRequest(req: Request): boolean {
    const forwardedProto = String(req.headers['x-forwarded-proto'] || '')
      .split(',')[0]
      .trim()
      .toLowerCase();
    return Boolean(req.secure || req.protocol === 'https' || forwardedProto === 'https');
  }

  private setNoStoreHeaders(res: Response) {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
    res.setHeader('Pragma', 'no-cache');
  }

  private setSessionCookies(req: Request, res: Response, token: string) {
    const isHttps = this.isHttpsRequest(req);
    const maxAge = 30 * 24 * 60 * 60 * 1000; // 30 days

    // HTTP-only session cookie
    res.cookie('unsulid_session', token, {
      httpOnly: true,
      secure: isHttps,
      sameSite: 'lax',
      maxAge,
      path: '/',
    });

    // Double-submit CSRF cookie (readable by same-origin JS to send via x-csrf-token)
    const csrfToken = crypto.randomBytes(24).toString('hex');
    res.cookie('unsulid_csrf', csrfToken, {
      httpOnly: false,
      secure: isHttps,
      sameSite: 'lax',
      maxAge,
      path: '/',
    });
  }

  private clearSessionCookies(res: Response) {
    res.clearCookie('unsulid_session', { path: '/' });
    res.clearCookie('unsulid_csrf', { path: '/' });
  }

  @Get('config')
  getAuthConfig(@Res({ passthrough: true }) res: Response) {
    this.setNoStoreHeaders(res);
    const googleConfigured = this.authService.isGoogleOAuthConfigured();
    return {
      success: true,
      googleConfigured,
      oauthStartUrl: this.authService.getOAuthStartUrl(),
      ...(!googleConfigured ? { errorCode: 'GOOGLE_AUTH_UNAVAILABLE' } : {}),
    };
  }

  @Get('google')
  async initiateGoogleLogin(
    @Query('redirect') redirect: string | undefined,
    @Query('origin') originParam: string | undefined,
    @Req() req: Request,
    @Res() res: Response
  ) {
    this.setNoStoreHeaders(res);
    const reqHost = (req.headers['x-forwarded-host'] || req.headers.host) as string | undefined;
    const frontendOrigin = this.authService.resolveFrontendOrigin([
      originParam,
      req.headers.origin as string | undefined,
      req.headers.referer as string | undefined,
      reqHost ? `${this.isHttpsRequest(req) ? 'https' : 'http'}://${reqHost}` : undefined,
    ]);
    const safeRedirect = this.authService.sanitizeRedirectPath(redirect);
    const prefersJson = Boolean(
      req.headers.accept?.includes('application/json') &&
        !req.headers.accept?.includes('text/html')
    );

    if (!this.authService.isGoogleOAuthConfigured()) {
      this.logger.error(
        'Google OAuth start aborted: server OAuth credentials are missing or invalid.'
      );
      if (prefersJson) {
        return res.status(HttpStatus.SERVICE_UNAVAILABLE).json({
          success: false,
          errorCode: 'GOOGLE_AUTH_UNAVAILABLE',
          message: 'Google Sign-In is temporarily unavailable. Please try again later.',
        });
      }
      const targetUrl = new URL(safeRedirect, frontendOrigin);
      targetUrl.searchParams.set('auth_error', 'GOOGLE_AUTH_UNAVAILABLE');
      return res.redirect(302, targetUrl.toString());
    }

    try {
      const { url, signedStateCookie } = this.authService.getGoogleAuthorizationRequest(
        redirect,
        frontendOrigin
      );
      const isHttps = this.isHttpsRequest(req);

      res.cookie('unsulid_oauth_state', signedStateCookie, {
        httpOnly: true,
        secure: isHttps,
        sameSite: 'lax',
        maxAge: 10 * 60 * 1000, // 10 minutes
        path: '/',
      });

      this.logger.log(
        `Starting Google OAuth flow (callbackOrigin=${this.authService.getGoogleCallbackOrigin()}, frontendOrigin=${frontendOrigin}, secureCookie=${isHttps})`
      );

      return res.redirect(302, url);
    } catch (err: any) {
      this.logger.error(`Google OAuth initiation failed: ${err?.message || 'unknown error'}`);
      if (prefersJson) {
        return res.status(HttpStatus.SERVICE_UNAVAILABLE).json({
          success: false,
          errorCode: 'GOOGLE_AUTH_UNAVAILABLE',
          message: 'Google Sign-In is temporarily unavailable. Please try again later.',
        });
      }
      const targetUrl = new URL(safeRedirect, frontendOrigin);
      targetUrl.searchParams.set('auth_error', 'GOOGLE_AUTH_UNAVAILABLE');
      return res.redirect(302, targetUrl.toString());
    }
  }

  @Get('google/callback')
  async googleOAuthCallback(
    @Query('code') code: string | undefined,
    @Query('state') state: string | undefined,
    @Query('error') oauthError: string | undefined,
    @Req() req: Request,
    @Res() res: Response
  ) {
    this.setNoStoreHeaders(res);
    const reqHost = (req.headers['x-forwarded-host'] || req.headers.host) as string | undefined;
    const rawStateCookie = req.cookies?.unsulid_oauth_state;
    res.clearCookie('unsulid_oauth_state', { path: '/' });

    const verifiedState = this.authService.verifySignedOAuthState(rawStateCookie, state);
    const frontendBase =
      verifiedState?.frontendOrigin ||
      this.authService.getAllowedFrontendBaseUrl(reqHost);
    const safeRedirect = verifiedState?.redirect || '/account';

    if (oauthError) {
      this.logger.warn(`Google OAuth callback returned provider error: ${oauthError}`);
      const targetUrl = new URL(safeRedirect, frontendBase);
      targetUrl.searchParams.set(
        'auth_error',
        oauthError === 'access_denied' ? 'GOOGLE_AUTH_CANCELLED' : 'GOOGLE_AUTH_FAILED'
      );
      return res.redirect(302, targetUrl.toString());
    }

    if (!verifiedState || !code) {
      this.logger.warn(
        `Google OAuth callback rejected (stateCookiePresent=${Boolean(rawStateCookie)}, queryStatePresent=${Boolean(state)}, codePresent=${Boolean(code)})`
      );
      const targetUrl = new URL(safeRedirect, frontendBase);
      targetUrl.searchParams.set('auth_error', 'GOOGLE_AUTH_EXPIRED');
      return res.redirect(302, targetUrl.toString());
    }

    try {
      const userAgent = req.headers['user-agent'];
      const ipAddress = req.ip;
      const result = await this.authService.authenticateWithGoogleCode(
        code,
        verifiedState.nonce,
        userAgent,
        ipAddress
      );

      this.setSessionCookies(req, res, result.token);

      // Show profile setup form ONLY for new users or users who haven't filled their profile yet.
      // Returning users with saved profile details go straight to /account (or their intended destination).
      const hasCompletedProfile = Boolean(
        result.user.phone &&
          result.user.address &&
          result.user.city &&
          result.user.state &&
          result.user.pinCode
      );
      const isAccountEntry =
        safeRedirect === '/account' ||
        safeRedirect === '/account/profile' ||
        safeRedirect === '/';

      let finalRedirect = safeRedirect;
      let isSetup = false;
      if (isAccountEntry) {
        if (result.isNewUser || !hasCompletedProfile) {
          finalRedirect = '/account/profile';
          isSetup = true;
        } else {
          finalRedirect = '/account';
        }
      }

      // If frontend and backend callback are on different origins (e.g. Vercel <-> Render),
      // redirect through the frontend's /api/auth/session-exchange proxy so the HTTP-only
      // session cookie is also set as a first-party cookie on the frontend domain.
      const callbackOrigin = this.authService.getGoogleCallbackOrigin();
      if (new URL(frontendBase).origin !== callbackOrigin) {
        const handoffCode = this.authService.createSessionHandoff(
          result.token,
          frontendBase,
          finalRedirect,
          isSetup,
        );
        const exchangeUrl = new URL('/api/auth/session-exchange', frontendBase);
        exchangeUrl.searchParams.set('code', handoffCode);
        exchangeUrl.searchParams.set('redirect', finalRedirect);
        if (isSetup) {
          exchangeUrl.searchParams.set('setup', '1');
        }
        return res.redirect(302, exchangeUrl.toString());
      }

      const targetUrl = new URL(finalRedirect, frontendBase);
      targetUrl.searchParams.set('auth', 'success');
      if (isSetup) {
        targetUrl.searchParams.set('setup', '1');
      }
      return res.redirect(302, targetUrl.toString());
    } catch (err: any) {
      this.logger.error(`Google OAuth callback processing failed: ${err?.message || 'unknown error'}`);
      const targetUrl = new URL(safeRedirect, frontendBase);
      const errResp = err instanceof HttpException ? (err.getResponse() as any) : null;
      const safeErrorCode =
        errResp?.errorCode ||
        (err?.status === 503 ? 'GOOGLE_AUTH_UNAVAILABLE' : 'GOOGLE_AUTH_FAILED');
      targetUrl.searchParams.set('auth_error', safeErrorCode);
      return res.redirect(302, targetUrl.toString());
    }
  }

  /**
   * Completes first-party session cookie placement on the frontend origin (Vercel)
   * after the backend OAuth callback (Render) verifies Google sign-in.
   */
  @Get('session-exchange')
  async exchangeSessionHandoff(
    @Query('code') code: string | undefined,
    @Query('redirect') redirect: string | undefined,
    @Req() req: Request,
    @Res() res: Response
  ) {
    this.setNoStoreHeaders(res);
    const reqHost = (req.headers['x-forwarded-host'] || req.headers.host) as string | undefined;
    const fallbackFrontendBase = this.authService.getAllowedFrontendBaseUrl(reqHost);
    const safeRedirect = this.authService.sanitizeRedirectPath(redirect);

    const handoff = await this.authService.consumeSessionHandoff(code);
    if (!handoff) {
      this.logger.warn('Session exchange rejected: missing, expired, or already-used handoff code.');
      const failUrl = new URL(safeRedirect, fallbackFrontendBase);
      failUrl.searchParams.set('auth_error', 'GOOGLE_AUTH_EXPIRED');
      return res.redirect(302, failUrl.toString());
    }

    this.setSessionCookies(req, res, handoff.sessionToken);

    const targetUrl = new URL(handoff.finalRedirect, handoff.frontendOrigin);
    targetUrl.searchParams.set('auth', 'success');
    if (handoff.isSetup) {
      targetUrl.searchParams.set('setup', '1');
    }
    return res.redirect(302, targetUrl.toString());
  }

  /**
   * Backend verification endpoint for a Google ID Token.
   * Cryptographically verifies the token via Google's public keys before issuing an HTTP-only session cookie.
   */
  @Post('google/token')
  @HttpCode(HttpStatus.OK)
  async verifyGoogleToken(
    @Body() dto: GoogleTokenDto,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response
  ) {
    try {
      const result = await this.authService.authenticateWithGoogleIdToken(
        dto.idToken,
        req.headers['user-agent'],
        req.ip
      );

      this.setSessionCookies(req, res, result.token);

      return {
        success: true,
        message: result.message,
        isNewUser: result.isNewUser,
        user: result.user,
      };
    } catch (err: any) {
      if (err instanceof HttpException) {
        throw err;
      }
      this.logger.error(`Unexpected error in Google token sign-in: ${err?.message || 'unknown error'}`);
      throw new HttpException(
        {
          success: false,
          errorCode: 'GOOGLE_AUTH_UNAVAILABLE',
          message: 'Google Sign-In is temporarily unavailable. Please try again later.',
        },
        HttpStatus.SERVICE_UNAVAILABLE
      );
    }
  }

  @Get('me')
  async getProfile(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const token =
      req.cookies?.unsulid_session ||
      (req.headers['authorization']?.startsWith('Bearer ')
        ? req.headers['authorization'].substring(7)
        : null) ||
      (req.headers['x-session-token'] as string);

    if (!token) {
      return {
        success: true,
        authenticated: false,
        user: null,
      };
    }

    const user = await this.authService.validateSession(token);
    if (!user) {
      if (req.cookies?.unsulid_session) {
        this.clearSessionCookies(res);
      }
      return {
        success: true,
        authenticated: false,
        user: null,
      };
    }

    // Ensure CSRF cookie is present for authenticated cookie sessions
    if (req.cookies?.unsulid_session && !req.cookies?.unsulid_csrf) {
      const isHttps = this.isHttpsRequest(req);
      res.cookie('unsulid_csrf', crypto.randomBytes(24).toString('hex'), {
        httpOnly: false,
        secure: isHttps,
        sameSite: 'lax',
        maxAge: 30 * 24 * 60 * 60 * 1000,
        path: '/',
      });
    }

    return {
      success: true,
      authenticated: true,
      user: this.authService.sanitizeUser(user),
    };
  }

  @Put('profile')
  @UseGuards(AuthGuard)
  async updateProfile(@Req() req: any, @Body() dto: UpdateProfileDto) {
    return this.authService.updateProfile(req.user.id, dto);
  }

  @Post('logout')
  @HttpCode(HttpStatus.OK)
  async logout(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const token =
      req.cookies?.unsulid_session ||
      (req.headers['authorization']?.startsWith('Bearer ')
        ? req.headers['authorization'].substring(7)
        : null) ||
      (req.headers['x-session-token'] as string);

    if (token) {
      await this.authService.logout(token);
    }

    this.clearSessionCookies(res);
    return { success: true, message: 'Logged out successfully' };
  }
}
