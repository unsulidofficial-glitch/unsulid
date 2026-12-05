'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Bell, Volume2, VolumeX, X, ArrowRight, Sparkles } from 'lucide-react';
import { api } from '@/lib/api';

interface LiveOrderAlert {
  id: string;
  orderNumber: string;
  customerName: string;
  city?: string;
  state?: string;
  orderStatus?: string;
  paymentMethod?: string;
  itemsSummary?: string;
  grandTotal: number;
}

interface LowStockAlertItem {
  id: string;
  name: string;
  stock: number;
  initialStock?: number;
  remainingPercent?: number;
  milestoneKey?: string | null;
  milestoneLabel?: string;
  isCriticalRepeat?: boolean;
  needsGotItAck?: boolean;
  isThirtyPercentLow?: boolean;
}

export function playLongStockAlertSound() {
  if (typeof window === 'undefined') return;
  const bridge = (window as any).AndroidBridge;
  if (bridge?.playStockAlert) {
    try {
      bridge.playStockAlert();
      return;
    } catch {}
  }

  // Browser custom Alert sound (independent from Sales Ka-Ching sound)
  try {
    const customAlertAudio = localStorage.getItem('unsulid_custom_alert_sound_data');
    if (customAlertAudio) {
      const audio = new Audio(customAlertAudio);
      audio.volume = 1.0;
      audio.play().catch(() => {});
      return;
    }
  } catch {}

  try {
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    const notes = [880, 1174.66, 880, 1318.51, 880, 1174.66, 1567.98];
    notes.forEach((freq, i) => {
      const start = now + i * 0.45;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.18, start + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.4);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.42);
    });
    setTimeout(() => ctx.close().catch(() => {}), 4200);
  } catch {}
}

const CASCADE_STAGGER_MS = 320;
let lastCascadePlayAt = 0;

/**
 * Plays either the user's selected custom sound (localStorage / AndroidBridge)
 * or the built-in Web Audio two-tone cash register chime.
 * Supports rapid overlapping cascade playback when multiple orders arrive close together.
 */
export function playKaChingSound() {
  if (typeof window === 'undefined') return;

  // Inside Android APK, delegate to native overlapping MediaPlayer pool
  const bridge = (window as any).AndroidBridge;
  if (bridge?.testKaChing) {
    try {
      bridge.testKaChing();
      return;
    } catch {}
  }

  // Browser custom uploaded sound: fresh Audio instance each call so bursts overlap naturally
  try {
    const customAudioData = localStorage.getItem('unsulid_custom_sound_data');
    if (customAudioData) {
      const audio = new Audio(customAudioData);
      audio.volume = 1.0;
      audio.play().catch(() => {});
      return;
    }
  } catch {}

  try {
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const clickOsc = ctx.createOscillator();
    const clickGain = ctx.createGain();
    clickOsc.type = 'triangle';
    clickOsc.frequency.setValueAtTime(1100, now);
    clickOsc.frequency.exponentialRampToValueAtTime(320, now + 0.06);
    clickGain.gain.setValueAtTime(0.25, now);
    clickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.065);
    clickOsc.connect(clickGain);
    clickGain.connect(ctx.destination);
    clickOsc.start(now);
    clickOsc.stop(now + 0.07);

    const tones = [
      { freq: 1567.98, start: 0.08, dur: 0.55, vol: 0.28 },
      { freq: 2093.0, start: 0.14, dur: 0.75, vol: 0.32 },
      { freq: 3135.96, start: 0.14, dur: 0.65, vol: 0.14 },
    ];

    tones.forEach((t) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(t.freq, now + t.start);
      gain.gain.setValueAtTime(0.001, now + t.start);
      gain.gain.linearRampToValueAtTime(t.vol, now + t.start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + t.start + t.dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + t.start);
      osc.stop(now + t.start + t.dur + 0.02);
    });

    setTimeout(() => {
      ctx.close().catch(() => {});
    }, 1200);
  } catch {
    // Browser autoplay policy may block until user interacts once
  }
}

function formatOrderHash(orderNumber?: string): string {
  const clean = (orderNumber || 'UNS-NEW').replace(/^#/, '');
  return `#${clean}`;
}

export const AdminOrderNotifier: React.FC = () => {
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [streamConnected, setStreamConnected] = useState(false);
  const [newOrderBanner, setNewOrderBanner] = useState<LiveOrderAlert | null>(null);
  const [lowStockBanner, setLowStockBanner] = useState<LowStockAlertItem | null>(null);

  const seenIdsRef = useRef<Set<string>>(new Set());
  const seenLowStockIdsRef = useRef<Set<string>>(new Set());
  const initializedRef = useRef(false);
  const soundEnabledRef = useRef(soundEnabled);

  useEffect(() => {
    soundEnabledRef.current = soundEnabled;
  }, [soundEnabled]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const token = localStorage.getItem('unsulid_admin_token');
      if (token) {
        (window as any).AndroidBridge?.onAdminToken?.(token);
      }
    } catch {}
  }, []);

  useEffect(() => {
    let active = true;
    let eventSource: EventSource | null = null;
    let reconnectTimer: ReturnType<typeof setTimeout> | null = null;

    const triggerCascade = (incoming: LiveOrderAlert[]) => {
      // Only notify for genuine buyer orders (exclude unpaid/abandoned/cancelled)
      const unseen = incoming.filter(
        (o) =>
          o?.id &&
          !seenIdsRef.current.has(o.id) &&
          o.orderStatus !== 'PAYMENT_PENDING' &&
          o.orderStatus !== 'FAILED' &&
          o.orderStatus !== 'CANCELLED'
      );
      if (unseen.length === 0) return;

      unseen.forEach((o) => seenIdsRef.current.add(o.id));
      if (seenIdsRef.current.size > 150) {
        const recentKeys = Array.from(seenIdsRef.current).slice(-100);
        seenIdsRef.current = new Set(recentKeys);
      }

      // Oldest-to-newest so latest order sits on the floating card and plays last to full finish
      const ordered = [...unseen].reverse();
      const latest = ordered[ordered.length - 1];
      setNewOrderBanner(latest);

      const isAndroidApk = Boolean((window as any).AndroidBridge);
      if (!soundEnabledRef.current || isAndroidApk) return;

      const now = Date.now();
      ordered.forEach((_, idx) => {
        const scheduledAt = Math.max(now, lastCascadePlayAt + CASCADE_STAGGER_MS) + idx * CASCADE_STAGGER_MS;
        const delay = Math.max(0, scheduledAt - now);
        if (idx === ordered.length - 1) {
          lastCascadePlayAt = scheduledAt;
        }
        setTimeout(() => {
          if (active && soundEnabledRef.current) {
            playKaChingSound();
          }
        }, delay);
      });
    };

    const syncStatsSnapshot = () => {
      api.admin
        .getStats()
        .then((res) => {
          if (!active || !res?.stats) return;
          const alertsList: LowStockAlertItem[] = (
            res.stats.stockAlerts ||
            res.stats.lowStockProducts ||
            []
          ).filter((p: LowStockAlertItem) => Boolean(p.milestoneKey) && p.needsGotItAck !== false);

          if (alertsList.length > 0) {
            const topAlert = alertsList[0];
            setLowStockBanner(topAlert);
            const milestoneTag = `${topAlert.id}:${topAlert.milestoneKey}`;
            const isNewMilestone = !seenLowStockIdsRef.current.has(milestoneTag);
            // If <40% (isCriticalRepeat) and unacknowledged with Got It, keep repeating on each cycle
            if (
              (isNewMilestone || topAlert.isCriticalRepeat) &&
              soundEnabledRef.current &&
              !(window as any).AndroidBridge
            ) {
              seenLowStockIdsRef.current.add(milestoneTag);
              playLongStockAlertSound();
            } else if (isNewMilestone) {
              seenLowStockIdsRef.current.add(milestoneTag);
            }
          } else {
            setLowStockBanner(null);
          }

          const recent: LiveOrderAlert[] = res.stats.recentOrders || [];
          if (!initializedRef.current) {
            recent.forEach((o) => o?.id && seenIdsRef.current.add(o.id));
            initializedRef.current = true;
            return;
          }
          triggerCascade(recent);
        })
        .catch(() => {});
    };

    const connectStream = () => {
      if (!active || typeof EventSource === 'undefined') return;
      const token =
        typeof window !== 'undefined' ? localStorage.getItem('unsulid_admin_token') : null;
      const streamUrl = token
        ? `/api/admin/orders/stream?token=${encodeURIComponent(token)}`
        : '/api/admin/orders/stream';

      try {
        eventSource = new EventSource(streamUrl, { withCredentials: true });
        eventSource.onopen = () => {
          if (!active) return;
          setStreamConnected(true);
          syncStatsSnapshot();
        };
        eventSource.addEventListener('new-order', (ev: MessageEvent) => {
          if (!active) return;
          try {
            const payload = JSON.parse(ev.data) as LiveOrderAlert;
            if (!initializedRef.current) {
              initializedRef.current = true;
            }
            triggerCascade([payload]);
          } catch {}
        });
        eventSource.onerror = () => {
          if (!active) return;
          setStreamConnected(false);
          eventSource?.close();
          eventSource = null;
          if (!reconnectTimer) {
            reconnectTimer = setTimeout(() => {
              reconnectTimer = null;
              connectStream();
            }, 2500);
          }
        };
      } catch {
        setStreamConnected(false);
      }
    };

    syncStatsSnapshot();
    connectStream();

    // Low-frequency 30s safety check (main alerts arrive instantaneously via SSE)
    const fallbackInterval = setInterval(syncStatsSnapshot, 30000);

    return () => {
      active = false;
      clearInterval(fallbackInterval);
      if (reconnectTimer) clearTimeout(reconnectTimer);
      eventSource?.close();
    };
  }, []);

  return (
    <>
      {/* Vercel Pure Black + White Border + 20% Vibrant Red #f20b18 Control Strip */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 rounded-md bg-black border border-white/25 text-xs">
        <div className="flex items-center gap-2 text-white">
          <span
            className={`w-2 h-2 rounded-full shrink-0 ${
              streamConnected ? 'bg-[#f20b18] animate-pulse' : 'bg-white/60 animate-pulse'
            }`}
          />
          <span className="text-[11px] font-mono">
            {streamConnected ? 'LIVE STREAM ACTIVE' : 'ORDER MONITOR ACTIVE'}{' '}
            <span className="hidden sm:inline text-white/50">• 0s push</span>
          </span>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/admin/notifications"
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded bg-black hover:bg-white/10 border border-white/30 text-white text-[11px] font-medium transition-colors"
          >
            <Bell className="w-3 h-3 text-[#f20b18]" />
            <span className="hidden sm:inline">Sound Settings</span>
            <span className="sm:hidden">Sound</span>
          </Link>

          <button
            type="button"
            onClick={() => playKaChingSound()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#f20b18] border border-[#f20b18] text-white hover:bg-[#d90915] transition-colors text-[11px] font-semibold cursor-pointer"
          >
            <Sparkles className="w-3 h-3 text-white" />
            <span>Test Sound</span>
          </button>

          <button
            type="button"
            onClick={() => setSoundEnabled((prev) => !prev)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded bg-black hover:bg-white/10 border border-white/30 text-white text-[11px] cursor-pointer"
          >
            {soundEnabled ? (
              <>
                <Volume2 className="w-3.5 h-3.5 text-white" />
                <span className="hidden sm:inline">Sound On</span>
              </>
            ) : (
              <>
                <VolumeX className="w-3.5 h-3.5 text-[#f20b18]" />
                <span className="hidden sm:inline">Muted</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Progressive Stock Alert Banner (60%, 40%, <40% Repeating until Got It) */}
      {lowStockBanner && (
        <div className="mb-5 p-3.5 rounded-md bg-black border border-[#f20b18] border-l-4 border-l-[#f20b18] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="text-xs font-sans">
            <span className="text-[10px] font-mono uppercase tracking-wider text-[#f20b18] font-bold block">
              {lowStockBanner.isCriticalRepeat
                ? `CRITICAL STOCK ALERT (${lowStockBanner.remainingPercent ?? 0}% LEFT • REPEATING)`
                : `STOCK MILESTONE ALERT (${lowStockBanner.remainingPercent ?? 60}% LEFT)`}
            </span>
            <span className="text-white font-semibold">{lowStockBanner.name}</span>{' '}
            <span className="text-white/75 font-mono">
              — {lowStockBanner.milestoneLabel || `${lowStockBanner.stock} units remaining!`}
            </span>
          </div>
          <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
            <button
              type="button"
              onClick={async () => {
                const targetId = lowStockBanner.id;
                setLowStockBanner(null);
                try {
                  await api.admin.acknowledgeStockAlert(targetId);
                  (window as any).AndroidBridge?.acknowledgeStockAlert?.(targetId);
                } catch {}
              }}
              className="px-3.5 py-1.5 rounded bg-emerald-500 hover:bg-emerald-400 text-black text-[11px] font-mono font-bold whitespace-nowrap cursor-pointer"
            >
              Got It ✓
            </button>
            <Link
              href="/admin/products"
              className="px-3 py-1.5 rounded bg-[#f20b18] text-white text-[11px] font-mono font-bold whitespace-nowrap"
            >
              Restock →
            </Link>
          </div>
        </div>
      )}

      {/* Floating Vercel New Order Alert Frame */}
      {newOrderBanner && (
        <div className="mb-6 p-4 rounded-md bg-black border border-white/35 border-l-4 border-l-[#f20b18] flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-in slide-in-from-top-3 duration-300">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded bg-black border border-white/25 flex items-center justify-center shrink-0 overflow-hidden p-1">
              <img src="/icon.png" alt="UNSULID" className="w-full h-full object-contain" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-0.5">
                <span className="text-[10px] uppercase font-mono tracking-[0.18em] text-[#f20b18] font-bold">
                  NEW ORDER {formatOrderHash(newOrderBanner.orderNumber)}
                </span>
                {newOrderBanner.paymentMethod && (
                  <span className="px-1.5 py-0.5 rounded bg-[#f20b18] text-[9px] font-mono text-white font-bold">
                    {newOrderBanner.paymentMethod}
                  </span>
                )}
              </div>
              <p className="text-sm text-white font-medium">
                {newOrderBanner.customerName}
                {newOrderBanner.city ? ` (${newOrderBanner.city})` : ''} —{' '}
                <strong className="text-white">
                  ₹{Number(newOrderBanner.grandTotal || 0).toLocaleString('en-IN')}
                </strong>
              </p>
              {newOrderBanner.itemsSummary && (
                <p className="text-[11px] text-white/65 mt-0.5">{newOrderBanner.itemsSummary}</p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 self-end sm:self-center">
            <Link
              href="/admin/orders"
              onClick={() => setNewOrderBanner(null)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-white text-black text-xs font-bold hover:bg-neutral-200 transition-colors"
            >
              <span>View Order</span>
              <ArrowRight className="w-3.5 h-3.5 text-[#f20b18]" />
            </Link>
            <button
              type="button"
              onClick={() => setNewOrderBanner(null)}
              aria-label="Dismiss new order alert"
              className="p-1.5 text-white/70 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export default AdminOrderNotifier;
