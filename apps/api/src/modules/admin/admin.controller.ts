import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Param,
  Body,
  Query,
  UseGuards,
  Req,
  Res,
  HttpCode,
  HttpStatus,
  Sse,
  MessageEvent,
} from '@nestjs/common';
import { Observable, interval, map, merge } from 'rxjs';
import { AdminService } from './admin.service';
import {
  AdminLoginDto,
  CreateProductDto,
  UpdateProductPriceDto,
  CreateCouponDto,
  UpdateCouponDto,
  UpdateShippingSettingsDto,
  UpdateCodSettingsDto,
  UpdatePaymentSettingsDto,
  UpdateStorefrontSettingsDto,
  UpdateOrderStatusDto,
} from './admin.dto';
import { AdminGuard, Roles } from './admin.guard';
import { Response } from 'express';

@Controller('admin')
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Post('auth/login')
  @HttpCode(HttpStatus.OK)
  async login(
    @Body() dto: AdminLoginDto,
    @Res({ passthrough: true }) res: Response
  ) {
    const result = await this.adminService.login(dto);

    const isProd = process.env.NODE_ENV === 'production';
    res.cookie('unsulid_admin_token', result.token, {
      httpOnly: true,
      secure: isProd,
      sameSite: isProd ? 'none' : 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
      path: '/',
    });

    return result;
  }

  @Post('auth/logout')
  @UseGuards(AdminGuard)
  @HttpCode(HttpStatus.OK)
  async logout(@Req() req: any, @Res({ passthrough: true }) res: Response) {
    const authHeader = req.headers?.['authorization'];
    const token =
      req.cookies?.unsulid_admin_token ||
      (authHeader && authHeader.startsWith('Bearer ') ? authHeader.substring(7) : null) ||
      req.headers?.['x-admin-token'];
    this.adminService.revokeSessionToken(token);
    res.clearCookie('unsulid_admin_token', { path: '/' });
    return { success: true, message: 'Admin logged out successfully' };
  }

  @Post('auth/device')
  @UseGuards(AdminGuard)
  @HttpCode(HttpStatus.OK)
  registerDevice(
    @Req() req: any,
    @Body() body: { deviceId?: string; deviceName?: string; platform?: string; appVersion?: string }
  ) {
    return this.adminService.registerAdminDevice(req.admin.email, body || {});
  }

  @Get('auth/devices')
  @UseGuards(AdminGuard)
  getRegisteredDevices(@Req() req: any) {
    return {
      success: true,
      devices: this.adminService.getRegisteredDevices(req.admin.email),
    };
  }

  @Get('auth/me')
  @UseGuards(AdminGuard)
  async getAdminProfile(@Req() req: any) {
    return {
      success: true,
      admin: {
        id: req.admin.id,
        email: req.admin.email,
        name: req.admin.name,
        role: req.admin.role,
      },
    };
  }

  // 11A. Dashboard Overview KPIs
  @Get('dashboard/stats')
  @UseGuards(AdminGuard)
  getDashboardStats() {
    return {
      success: true,
      stats: this.adminService.getDashboardStats(),
    };
  }

  @Post('stock-alerts/:id/acknowledge')
  @UseGuards(AdminGuard)
  @HttpCode(HttpStatus.OK)
  acknowledgeStockAlert(@Req() req: any, @Param('id') id: string) {
    return this.adminService.acknowledgeStockAlert(req.admin.email, id);
  }

  // Real-time Server-Sent Events (SSE) stream for instant new-order alerts
  @Sse('orders/stream')
  @UseGuards(AdminGuard)
  streamNewOrders(): Observable<MessageEvent> {
    const orders$ = this.adminService.getOrderEventsStream().pipe(
      map((order) => ({
        type: 'new-order',
        data: order,
      } as MessageEvent))
    );
    const heartbeat$ = interval(20000).pipe(
      map(() => ({
        type: 'ping',
        data: { ts: Date.now() },
      } as MessageEvent))
    );
    return merge(orders$, heartbeat$);
  }

  // 11B. Product Management
  @Get('products')
  @UseGuards(AdminGuard)
  getAllProducts() {
    return {
      success: true,
      products: this.adminService.getAllProducts(),
    };
  }

  @Post('products')
  @UseGuards(AdminGuard)
  @Roles('SUPER_ADMIN', 'ADMIN', 'PRODUCT_MANAGER')
  createProduct(@Req() req: any, @Body() dto: CreateProductDto) {
    return this.adminService.createProduct(req.admin.email, dto);
  }

  @Put('products/:slugOrId/price')
  @UseGuards(AdminGuard)
  @Roles('SUPER_ADMIN', 'ADMIN', 'PRODUCT_MANAGER')
  updateProductPrice(
    @Req() req: any,
    @Param('slugOrId') slugOrId: string,
    @Body() dto: UpdateProductPriceDto
  ) {
    return this.adminService.updateProductPrice(req.admin.email, slugOrId, dto);
  }

  @Delete('products/:slugOrId')
  @UseGuards(AdminGuard)
  @Roles('SUPER_ADMIN', 'ADMIN')
  deleteProduct(@Req() req: any, @Param('slugOrId') slugOrId: string) {
    return this.adminService.deleteProduct(req.admin.email, slugOrId);
  }

  // 11C. Coupons Management
  @Get('coupons')
  @UseGuards(AdminGuard)
  getAllCoupons() {
    return {
      success: true,
      coupons: this.adminService.getAllCoupons(),
    };
  }

  @Post('coupons')
  @UseGuards(AdminGuard)
  @Roles('SUPER_ADMIN', 'ADMIN')
  createCoupon(@Req() req: any, @Body() dto: CreateCouponDto) {
    return this.adminService.createCoupon(req.admin.email, dto);
  }

  @Put('coupons/:id/toggle')
  @UseGuards(AdminGuard)
  @Roles('SUPER_ADMIN', 'ADMIN')
  toggleCoupon(@Req() req: any, @Param('id') id: string) {
    return this.adminService.toggleCoupon(req.admin.email, id);
  }

  @Delete('coupons/:id')
  @UseGuards(AdminGuard)
  @Roles('SUPER_ADMIN')
  deleteCoupon(@Req() req: any, @Param('id') id: string) {
    return this.adminService.deleteCoupon(req.admin.email, id);
  }

  // 11D. Shipping Settings
  @Put('settings/shipping')
  @UseGuards(AdminGuard)
  @Roles('SUPER_ADMIN', 'ADMIN')
  updateShippingSettings(@Req() req: any, @Body() dto: UpdateShippingSettingsDto) {
    return this.adminService.updateShippingSettings(req.admin.email, dto);
  }

  // 11E. COD Settings
  @Put('settings/cod')
  @UseGuards(AdminGuard)
  @Roles('SUPER_ADMIN', 'ADMIN')
  updateCodSettings(@Req() req: any, @Body() dto: UpdateCodSettingsDto) {
    return this.adminService.updateCodSettings(req.admin.email, dto);
  }

  // 11F. Payment Settings
  @Put('settings/payments')
  @UseGuards(AdminGuard)
  @Roles('SUPER_ADMIN')
  updatePaymentSettings(@Req() req: any, @Body() dto: UpdatePaymentSettingsDto) {
    return this.adminService.updatePaymentSettings(req.admin.email, dto);
  }

  // 11G. Storefront Settings
  @Put('settings/storefront')
  @UseGuards(AdminGuard)
  @Roles('SUPER_ADMIN', 'ADMIN')
  updateStorefrontSettings(@Req() req: any, @Body() dto: UpdateStorefrontSettingsDto) {
    return this.adminService.updateStorefrontSettings(req.admin.email, dto);
  }

  // 11H. Customer Management
  @Get('customers')
  @UseGuards(AdminGuard)
  getAllCustomers(@Query('search') search?: string) {
    return {
      success: true,
      customers: this.adminService.getAllCustomers(search),
    };
  }

  @Put('customers/:id/toggle-block')
  @UseGuards(AdminGuard)
  @Roles('SUPER_ADMIN', 'ADMIN')
  toggleBlockCustomer(@Req() req: any, @Param('id') id: string) {
    return this.adminService.toggleBlockCustomer(req.admin.email, id);
  }

  // 11I. Order Management
  @Get('orders')
  @UseGuards(AdminGuard)
  getAllOrders(
    @Query('status') status?: string,
    @Query('paymentMethod') paymentMethod?: string,
    @Query('search') search?: string
  ) {
    return {
      success: true,
      orders: this.adminService.getAllOrders({ status, paymentMethod, search }),
    };
  }

  @Put('orders/:id/status')
  @UseGuards(AdminGuard)
  @Roles('SUPER_ADMIN', 'ADMIN', 'ORDER_MANAGER')
  updateOrderStatus(
    @Req() req: any,
    @Param('id') id: string,
    @Body() dto: UpdateOrderStatusDto
  ) {
    return this.adminService.updateOrderStatus(req.admin.email, id, dto);
  }

  @Put('orders/:id/pin')
  @UseGuards(AdminGuard)
  @Roles('SUPER_ADMIN', 'ADMIN', 'ORDER_MANAGER')
  togglePinOrder(@Req() req: any, @Param('id') id: string) {
    return this.adminService.togglePinOrder(req.admin.email, id);
  }

  @Delete('orders/:id')
  @UseGuards(AdminGuard)
  @Roles('SUPER_ADMIN', 'ADMIN', 'ORDER_MANAGER')
  deleteCancelledOrder(@Req() req: any, @Param('id') id: string) {
    return this.adminService.deleteCancelledOrder(req.admin.email, id);
  }

  @Get('orders/:id/label/pdf')
  @UseGuards(AdminGuard)
  exportSingleOrderLabelPdf(@Param('id') id: string, @Res() res: Response) {
    const pdfBuffer = this.adminService.exportConfirmedLabelsPdf(id);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="unsulid-label-${id}.pdf"`);
    return res.status(200).send(pdfBuffer);
  }

  @Get('reports/labels/pdf')
  @UseGuards(AdminGuard)
  exportConfirmedLabelsPdf(@Res() res: Response) {
    const pdfBuffer = this.adminService.exportConfirmedLabelsPdf();
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename="unsulid-confirmed-labels.pdf"');
    return res.status(200).send(pdfBuffer);
  }

  @Get('reports/orders/export')
  @UseGuards(AdminGuard)
  exportOrdersToCsv(@Res() res: Response) {
    const csvData = this.adminService.exportOrdersToCsv();
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="unsulid-orders-report.csv"');
    return res.status(200).send(csvData);
  }

  // 14. Audit Logs
  @Get('audit-logs')
  @UseGuards(AdminGuard)
  getAuditLogs() {
    return {
      success: true,
      logs: this.adminService.getAuditLogs(),
    };
  }
}

