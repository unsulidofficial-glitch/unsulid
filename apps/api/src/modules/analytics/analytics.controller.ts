import { Body, Controller, Get, HttpCode, HttpStatus, Post, Req, UseGuards } from '@nestjs/common';
import { AnalyticsService } from './analytics.service';
import { AdminGuard } from '@/modules/admin/admin.guard';
import { IsInt, IsOptional, IsString, Min } from 'class-validator';

class HeartbeatDto {
  @IsString()
  sessionId: string;

  @IsString()
  page: string;

  @IsOptional()
  @IsString()
  referrer?: string;

  @IsOptional()
  @IsString()
  utmSource?: string;

  @IsOptional()
  @IsString()
  deviceType?: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  cartCount?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  cartTotal?: number;
}

@Controller()
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) {}

  @Post('analytics/heartbeat')
  @HttpCode(HttpStatus.OK)
  recordHeartbeat(@Req() req: any, @Body() dto: HeartbeatDto) {
    const city = req.headers['x-vercel-ip-city'] || req.headers['cf-ipcity'];
    const country = req.headers['x-vercel-ip-country'] || req.headers['cf-ipcountry'];
    const ua = String(req.headers['user-agent'] || '').toLowerCase();
    const detectedDevice =
      dto.deviceType === 'Mobile' || /android|iphone|ipad|mobile/.test(ua)
        ? 'Mobile'
        : 'Desktop';

    const locationParts = [city, country].filter(Boolean).map((v) => decodeURIComponent(String(v)));
    const locationHint = locationParts.length > 0 ? locationParts.join(', ') : 'India';

    return this.analyticsService.recordHeartbeat({
      sessionId: dto.sessionId,
      page: dto.page,
      referrer: dto.referrer,
      utmSource: dto.utmSource,
      deviceType: detectedDevice,
      cartCount: dto.cartCount,
      cartTotal: dto.cartTotal,
      locationHint,
    });
  }

  @Get('admin/analytics/live')
  @UseGuards(AdminGuard)
  getLiveAnalytics() {
    return {
      success: true,
      live: this.analyticsService.getLiveSnapshot(),
    };
  }
}
