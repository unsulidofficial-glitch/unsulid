'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Bell, Volume2, VolumeX, X, ArrowRight, Sparkles } from 'lucide-react';
import { api } from '@/lib/api';

/**
 * Plays either the user's selected custom sound (localStorage / AndroidBridge)
 * or the built-in Web Audio two-tone cash register chime.
 */
export function playKaChingSound() {
  if (typeof window === 'undefined') return;

  // Inside the Android APK, delegate sound playback to native MediaPlayer so custom phone audio files work everywhere
  const bridge = (window as any).AndroidBridge;
  if (bridge?.testKaChing) {
    try {
      bridge.testKaChing();
      return;
    } catch {}
  }

  // If the admin uploaded a custom sound file in desktop/web browser, play it first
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

    // 1. Crisp mechanical register drawer click ("Ka-")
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

    // 2. Two shimmering metallic bell partials ("-Ching!")
    const tones = [
      { freq: 1567.98, start: 0.08, dur: 0.55, vol: 0.28 }, // G6
      { freq: 2093.0, start: 0.14, dur: 0.75, vol: 0.32 },  // C7
      { freq: 3135.96, start: 0.14, dur: 0.65, vol: 0.14 }, // G7 harmonic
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
    // Browser autoplay policy may block until user clicks once
  }
}

export const AdminOrderNotifier: React.FC = () => {
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [newOrderBanner, setNewOrderBanner] = useState<{
    orderNumber: string;
    customerName: string;
    grandTotal: number;
  } | null>(null);

  const lastKnownCountRef = useRef<number | null>(null);
  const lastKnownOrderIdRef = useRef<string | null>(null);

  // Sync admin token with Android APK bridge if running inside Android WebView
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

    const checkOrders = () => {
      api.admin
        .getStats()
        .then((res) => {
          if (!active || !res?.stats) return;
          const totalOrders: number = res.stats.totalOrders || 0;
          const latest = res.stats.recentOrders?.[0];

          if (lastKnownCountRef.current === null) {
            lastKnownCountRef.current = totalOrders;
            lastKnownOrderIdRef.current = latest?.id || null;
            return;
          }

          const hasNewOrder =
            totalOrders > lastKnownCountRef.current ||
            (latest?.id && latest.id !== lastKnownOrderIdRef.current);

          if (hasNewOrder && latest) {
            lastKnownCountRef.current = totalOrders;
            lastKnownOrderIdRef.current = latest.id;

            setNewOrderBanner({
              orderNumber: latest.orderNumber,
              customerName: latest.customerName,
              grandTotal: latest.grandTotal,
            });

            if (soundEnabled) {
              // On Android APK, background OrderMonitorService handles native playback without double-ringing
              const isAndroidApk = Boolean((window as any).AndroidBridge);
              if (!isAndroidApk) {
                playKaChingSound();
              }
            }
          }
        })
        .catch(() => {});
    };

    checkOrders();
    const interval = setInterval(checkOrders, 12000);
    return () => {
      active = false;
      clearInterval(interval);
    };
  }, [soundEnabled]);

  return (
    <>
      {/* Compact Live Sound & Chime Control Bar */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-[#141414] border border-white/10 text-xs">
        <div className="flex items-center gap-2 text-white/75">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shrink-0" />
          <span className="text-[11px] font-sans">
            Live Order Monitor Active <span className="hidden sm:inline text-white/40">• Auto-chimes on new order</span>
          </span>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/admin/notifications"
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-[#C6A15B] text-[11px] font-medium transition-colors"
          >
            <Bell className="w-3 h-3" />
            <span className="hidden sm:inline">Sound Settings</span>
            <span className="sm:hidden">Sound</span>
          </Link>

          <button
            type="button"
            onClick={() => {
              playKaChingSound();
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#5B0F18] text-[#F8F1E7] hover:bg-[#741522] transition-colors text-[11px] font-medium cursor-pointer"
          >
            <Sparkles className="w-3 h-3 text-[#C6A15B]" />
            <span>Test Sound</span>
          </button>

          <button
            type="button"
            onClick={() => setSoundEnabled((prev) => !prev)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-white/80 text-[11px] cursor-pointer"
          >
            {soundEnabled ? (
              <>
                <Volume2 className="w-3.5 h-3.5 text-emerald-400" />
                <span className="hidden sm:inline">Sound On</span>
              </>
            ) : (
              <>
                <VolumeX className="w-3.5 h-3.5 text-red-400" />
                <span className="hidden sm:inline">Muted</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Floating New Order Alert Banner */}
      {newOrderBanner && (
        <div className="mb-6 p-4 rounded-2xl bg-gradient-to-r from-[#5B0F18] to-[#2C070C] border border-[#C6A15B]/60 shadow-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-in slide-in-from-top-3 duration-300">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#C6A15B] text-[#0B0B0B] flex items-center justify-center shrink-0">
              <Bell className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] uppercase font-mono tracking-[0.2em] text-[#C6A15B] font-bold block">
                KA-CHING! NEW ORDER RECEIVED
              </span>
              <p className="text-sm text-white font-medium">
                {newOrderBanner.orderNumber} • {newOrderBanner.customerName} —{' '}
                <strong className="text-[#C6A15B]">
                  ₹{newOrderBanner.grandTotal.toLocaleString('en-IN')}
                </strong>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-end sm:self-center">
            <Link
              href="/admin/orders"
              onClick={() => setNewOrderBanner(null)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#C6A15B] text-[#0B0B0B] text-xs font-semibold hover:bg-white transition-colors"
            >
              <span>View Order</span>
              <ArrowRight className="w-3.5 h-3.5" />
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
