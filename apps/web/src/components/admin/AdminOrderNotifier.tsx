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
  paymentMethod?: string;
  itemsSummary?: string;
  grandTotal: number;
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

  const seenIdsRef = useRef<Set<string>>(new Set());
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
      const unseen = incoming.filter((o) => o?.id && !seenIdsRef.current.has(o.id));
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
      {/* Vercel-Style Charcoal & Midnight Black Control Strip with Burgundy Accent */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 rounded-lg bg-[#0E1014] border border-white/[0.08] text-xs">
        <div className="flex items-center gap-2 text-white/75">
          <span
            className={`w-2 h-2 rounded-full shrink-0 ${
              streamConnected ? 'bg-emerald-400 animate-pulse' : 'bg-[#A62436] animate-pulse'
            }`}
          />
          <span className="text-[11px] font-sans">
            {streamConnected ? 'Instant Live Stream Active' : 'Live Order Monitor Active'}{' '}
            <span className="hidden sm:inline text-white/40">• 0s push alerts</span>
          </span>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/admin/notifications"
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-[#16181E] hover:border-white/25 border border-white/10 text-white text-[11px] font-medium transition-colors"
          >
            <Bell className="w-3 h-3 text-[#E2B5BD]" />
            <span className="hidden sm:inline">Sound Settings</span>
            <span className="sm:hidden">Sound</span>
          </Link>

          <button
            type="button"
            onClick={() => playKaChingSound()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-gradient-to-r from-[#5B0F18] to-[#3A0A11] border border-[#8D1B2B]/50 text-white hover:from-[#721420] hover:to-[#4A0D16] transition-colors text-[11px] font-medium cursor-pointer"
          >
            <Sparkles className="w-3 h-3 text-white" />
            <span>Test Sound</span>
          </button>

          <button
            type="button"
            onClick={() => setSoundEnabled((prev) => !prev)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-[#16181E] hover:border-white/25 border border-white/10 text-white/80 text-[11px] cursor-pointer"
          >
            {soundEnabled ? (
              <>
                <Volume2 className="w-3.5 h-3.5 text-emerald-400" />
                <span className="hidden sm:inline">Sound On</span>
              </>
            ) : (
              <>
                <VolumeX className="w-3.5 h-3.5 text-[#F39CA8]" />
                <span className="hidden sm:inline">Muted</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Floating Vercel New Order Alert Frame */}
      {newOrderBanner && (
        <div className="mb-6 p-4 rounded-lg bg-gradient-to-r from-[#1A060A] via-[#101216] to-[#0E1014] border border-white/15 border-l-4 border-l-[#8D1B2B] shadow-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-in slide-in-from-top-3 duration-300">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-md bg-[#08090B] border border-white/15 flex items-center justify-center shrink-0 overflow-hidden p-1">
              <img src="/icon.png" alt="UNSULID" className="w-full h-full object-contain" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-0.5">
                <span className="text-[10px] uppercase font-mono tracking-[0.18em] text-[#E2B5BD] font-bold">
                  NEW ORDER {formatOrderHash(newOrderBanner.orderNumber)}
                </span>
                {newOrderBanner.paymentMethod && (
                  <span className="px-1.5 py-0.5 rounded bg-[#5B0F18]/60 border border-[#8D1B2B]/50 text-[9px] font-mono text-white">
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
                <p className="text-[11px] text-white/60 mt-0.5">{newOrderBanner.itemsSummary}</p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 self-end sm:self-center">
            <Link
              href="/admin/orders"
              onClick={() => setNewOrderBanner(null)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-white text-[#08090B] text-xs font-semibold hover:bg-neutral-200 transition-colors"
            >
              <span>View Order</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <button
              type="button"
              onClick={() => setNewOrderBanner(null)}
              aria-label="Dismiss new order alert"
              className="p-1.5 text-white/60 hover:text-white"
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
