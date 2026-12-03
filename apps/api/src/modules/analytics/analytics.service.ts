import { Injectable } from '@nestjs/common';

export interface VisitorHeartbeatInput {
  sessionId: string;
  page: string;
  referrer?: string;
  utmSource?: string;
  deviceType?: 'Mobile' | 'Desktop';
  cartCount?: number;
  cartTotal?: number;
  locationHint?: string;
}

export interface VisitorSession {
  sessionId: string;
  page: string;
  source: string;
  deviceType: 'Mobile' | 'Desktop';
  cartCount: number;
  cartTotal: number;
  locationHint: string;
  firstSeen: number;
  lastSeen: number;
}

@Injectable()
export class AnalyticsService {
  private readonly visitors = new Map<string, VisitorSession>();
  private currentDay = new Date().toISOString().slice(0, 10);
  private readonly todayVisitorIds = new Set<string>();
  private readonly todaySourceCounts = new Map<string, number>();

  private resetIfNewDay() {
    const today = new Date().toISOString().slice(0, 10);
    if (today !== this.currentDay) {
      this.currentDay = today;
      this.todayVisitorIds.clear();
      this.todaySourceCounts.clear();
    }
  }

  private resolveSource(utmSource?: string, referrer?: string): string {
    const utm = (utmSource || '').trim().toLowerCase();
    const ref = (referrer || '').trim().toLowerCase();
    const combined = `${utm} ${ref}`;

    if (combined.includes('instagram') || utm === 'ig') return 'Instagram';
    if (combined.includes('whatsapp') || combined.includes('wa.me')) return 'WhatsApp';
    if (combined.includes('google')) return 'Google Search';
    if (combined.includes('facebook') || combined.includes('fb.') || utm === 'fb') return 'Facebook';
    if (combined.includes('youtube') || combined.includes('youtu.be')) return 'YouTube';
    if (combined.includes('twitter') || combined.includes('x.com') || combined.includes('t.co')) return 'X / Twitter';

    if (utm) {
      return utm.charAt(0).toUpperCase() + utm.slice(1, 24);
    }

    if (ref && !ref.includes('unsulid.com') && !ref.includes('localhost')) {
      try {
        const hostname = new URL(ref).hostname.replace(/^www\./, '');
        if (hostname) return hostname;
      } catch {
        // Ignore malformed referrer
      }
    }

    return 'Direct';
  }

  private pruneExpired(now: number) {
    const cutoff = now - 10 * 60 * 1000; // Keep 10m in memory, active window is 2m
    for (const [id, session] of this.visitors.entries()) {
      if (session.lastSeen < cutoff) {
        this.visitors.delete(id);
      }
    }
  }

  recordHeartbeat(input: VisitorHeartbeatInput) {
    if (!input.sessionId || typeof input.sessionId !== 'string') {
      return { success: false };
    }

    this.resetIfNewDay();
    const now = Date.now();
    this.pruneExpired(now);

    const sid = input.sessionId.slice(0, 64);
    const existing = this.visitors.get(sid);
    const resolvedSource = existing?.source && existing.source !== 'Direct'
      ? existing.source
      : this.resolveSource(input.utmSource, input.referrer);

    if (!this.todayVisitorIds.has(sid)) {
      this.todayVisitorIds.add(sid);
      this.todaySourceCounts.set(
        resolvedSource,
        (this.todaySourceCounts.get(resolvedSource) || 0) + 1
      );
    }

    const updated: VisitorSession = {
      sessionId: sid,
      page: (input.page || '/').slice(0, 120),
      source: resolvedSource,
      deviceType: input.deviceType === 'Mobile' ? 'Mobile' : 'Desktop',
      cartCount: Math.max(0, Number(input.cartCount) || 0),
      cartTotal: Math.max(0, Number(input.cartTotal) || 0),
      locationHint: (input.locationHint || existing?.locationHint || 'India').slice(0, 48),
      firstSeen: existing?.firstSeen || now,
      lastSeen: now,
    };

    this.visitors.set(sid, updated);
    return { success: true };
  }

  getLiveSnapshot() {
    this.resetIfNewDay();
    const now = Date.now();
    this.pruneExpired(now);

    const activeCutoff = now - 2 * 60 * 1000; // Active in last 2 minutes
    const activeVisitors = Array.from(this.visitors.values())
      .filter((v) => v.lastSeen >= activeCutoff)
      .sort((a, b) => b.lastSeen - a.lastSeen)
      .map((v) => ({
        sessionId: v.sessionId.slice(0, 8),
        page: v.page,
        source: v.source,
        deviceType: v.deviceType,
        cartCount: v.cartCount,
        cartTotal: v.cartTotal,
        locationHint: v.locationHint,
        activeSeconds: Math.max(1, Math.round((now - v.firstSeen) / 1000)),
        lastSeenSecondsAgo: Math.max(0, Math.round((now - v.lastSeen) / 1000)),
      }));

    const sourceBreakdown = Array.from(this.todaySourceCounts.entries())
      .map(([source, count]) => ({ source, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6);

    const activeInCart = activeVisitors.filter((v) => v.cartCount > 0).length;
    const activeInCheckout = activeVisitors.filter((v) => v.page.startsWith('/checkout')).length;

    return {
      activeCount: activeVisitors.length,
      activeInCart,
      activeInCheckout,
      todayVisits: this.todayVisitorIds.size,
      sourceBreakdown,
      activeVisitors: activeVisitors.slice(0, 20),
      timestamp: new Date().toISOString(),
    };
  }
}
