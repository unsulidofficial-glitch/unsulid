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
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { GoogleTokenDto, UpdateProfileDto } from './auth.dto';
import { AuthGuard } from './auth.guard';
import { Response, Request } from 'express';
import * as crypto from 'crypto';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  private isHttpsRequest(req: Request): boolean {
    return Boolean(
      req.secure ||
        req.headers['x-forwarded-proto'] === 'https' ||
        process.env.FRONTEND_URL?.startsWith('https://')
    );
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
  getAuthConfig() {
    return {
      success: true,
      googleConfigured: this.authService.isGoogleOAuthConfigured(),
    };
  }

  @Get('google')
  async initiateGoogleLogin(
    @Query('redirect') redirect: string | undefined,
    @Req() req: Request,
    @Res() res: Response
  ) {
    const reqHost = (req.headers['x-forwarded-host'] || req.headers.host) as string | undefined;
    const frontendBase = this.authService.getAllowedFrontendBaseUrl(reqHost);
    const safeRedirect = this.authService.sanitizeRedirectPath(redirect);

    try {
      const { url, signedStateCookie } = this.authService.getGoogleAuthorizationRequest(redirect);
      const isHttps = this.isHttpsRequest(req);

      res.cookie('unsulid_oauth_state', signedStateCookie, {
        httpOnly: true,
        secure: isHttps,
        sameSite: 'lax',
        maxAge: 10 * 60 * 1000, // 10 minutes
        path: '/',
      });

      return res.redirect(302, url);
    } catch (err: any) {
      console.error('[AuthController] Google OAuth init error:', err?.message || err);
      const targetUrl = new URL(safeRedirect, frontendBase);
      targetUrl.searchParams.set('auth_error', 'oauth_not_configured');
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
    const reqHost = (req.headers['x-forwarded-host'] || req.headers.host) as string | undefined;
    const frontendBase = this.authService.getAllowedFrontendBaseUrl(reqHost);
    const rawStateCookie = req.cookies?.unsulid_oauth_state;
    res.clearCookie('unsulid_oauth_state', { path: '/' });

    const verifiedState = this.authService.verifySignedOAuthState(rawStateCookie, state);
    const safeRedirect = verifiedState?.redirect || '/account/profile';

    if (oauthError) {
      const targetUrl = new URL(safeRedirect, frontendBase);
      targetUrl.searchParams.set(
        'auth_error',
        oauthError === 'access_denied' ? 'cancelled' : 'oauth_failed'
      );
      return res.redirect(302, targetUrl.toString());
    }

    if (!verifiedState || !code) {
      const targetUrl = new URL(safeRedirect, frontendBase);
      targetUrl.searchParams.set('auth_error', 'invalid_state');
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

      const targetUrl = new URL(finalRedirect, frontendBase);
      targetUrl.searchParams.set('auth', 'success');
      if (isSetup) {
        targetUrl.searchParams.set('setup', '1');
      }
      return res.redirect(302, targetUrl.toString());
    } catch (err: any) {
      console.error('[AuthController] Google OAuth callback error:', err?.message || err);
      const targetUrl = new URL(safeRedirect, frontendBase);
      const codeParam = err?.message?.toLowerCase().includes('restricted')
        ? 'account_restricted'
        : 'google_verification_failed';
      targetUrl.searchParams.set('auth_error', codeParam);
      return res.redirect(302, targetUrl.toString());
    }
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
