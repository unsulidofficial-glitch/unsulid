import { Controller, Get, Req, Res } from '@nestjs/common';
import { Request, Response } from 'express';

@Controller()
export class AppController {
  private getFrontendUrl(): string {
    return (
      process.env.FRONTEND_URL?.split(',')[0]?.trim().replace(/\/$/, '') ||
      'http://localhost:3001'
    );
  }

  private getBackendUrl(): string {
    return (process.env.BACKEND_URL || 'http://localhost:3000').replace(/\/$/, '');
  }

  @Get()
  getRoot(@Req() req: Request, @Res() res: Response) {
    const acceptsHtml = req.headers.accept?.includes('text/html');
    const frontendUrl = this.getFrontendUrl();
    const backendUrl = this.getBackendUrl();
    if (acceptsHtml) {
      return res.redirect(302, frontendUrl);
    }
    return res.status(200).json({
      status: 'ok',
      service: 'UNSULID® Fine Fragrances API Engine',
      version: '1.0.0',
      storefront: frontendUrl,
      documentation: `${backendUrl}/api`,
    });
  }

  @Get('api')
  getApiManifest(@Req() req: Request, @Res() res: Response) {
    const acceptsHtml = req.headers.accept?.includes('text/html');
    const frontendUrl = this.getFrontendUrl();
    const backendUrl = this.getBackendUrl();
    if (acceptsHtml) {
      return res.redirect(302, frontendUrl);
    }
    return res.status(200).json({
      status: 'ok',
      service: 'UNSULID® Fine Fragrances API Engine',
      version: '1.0.0',
      storefront: frontendUrl,
      documentation: `${backendUrl}/api`,
      endpoints: {
        health: '/health',
        auth: '/api/auth',
        products: '/api/products',
        cart: '/api/cart',
        orders: '/api/orders',
        admin: '/api/admin',
        settings: '/api/settings',
      },
    });
  }

  @Get('health')
  getHealth() {
    return {
      status: 'ok',
      service: 'UNSULID API',
      timestamp: new Date().toISOString(),
      storefront: this.getFrontendUrl(),
    };
  }
}


