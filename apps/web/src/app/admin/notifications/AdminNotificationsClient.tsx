'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  Bell,
  Music,
  Upload,
  Volume2,
  RotateCcw,
  ShieldCheck,
  Smartphone,
  BatteryCharging,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
} from 'lucide-react';
import { playKaChingSound } from '@/components/admin/AdminOrderNotifier';

const STORAGE_SOUND_DATA = 'unsulid_custom_sound_data';
const STORAGE_SOUND_NAME = 'unsulid_custom_sound_name';
const MAX_WEB_AUDIO_BYTES = 2.5 * 1024 * 1024; // 2.5 MB limit for localStorage persistence

export default function AdminNotificationsClient() {
  const [isAndroidApk, setIsAndroidApk] = useState(false);
  const [notifAllowed, setNotifAllowed] = useState<boolean>(true);
  const [selectedSoundName, setSelectedSoundName] = useState<string>('');
  const [statusMessage, setStatusMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const syncStateFromEnvironment = () => {
    if (typeof window === 'undefined') return;
    const bridge = (window as any).AndroidBridge;

    if (bridge) {
      setIsAndroidApk(true);
      try {
        if (typeof bridge.getNotificationSoundName === 'function') {
          setSelectedSoundName(bridge.getNotificationSoundName() || '');
        } else if (typeof (window as any).__UNSULID_ANDROID_SOUND__ === 'string') {
          setSelectedSoundName((window as any).__UNSULID_ANDROID_SOUND__);
        }
        if (typeof bridge.isNotificationsAllowed === 'function') {
          setNotifAllowed(Boolean(bridge.isNotificationsAllowed()));
        }
      } catch {}
    } else {
      setIsAndroidApk(false);
      setSelectedSoundName(localStorage.getItem(STORAGE_SOUND_NAME) || '');
    }
  };

  useEffect(() => {
    syncStateFromEnvironment();

    const handleAndroidSync = (ev: any) => {
      if (ev?.detail?.soundName !== undefined) {
        setSelectedSoundName(ev.detail.soundName || '');
      } else {
        syncStateFromEnvironment();
      }
    };

    (window as any).onAndroidSoundSelected = (name: string) => {
      setSelectedSoundName(name || '');
      if (name) {
        setStatusMessage({
          type: 'success',
          text: `Notification sound updated to "${name}". Every new order will now ring with this audio!`,
        });
      } else {
        setStatusMessage({
          type: 'success',
          text: 'Notification sound reset to built-in default chime.',
        });
      }
    };

    window.addEventListener('unsulid-android-sync', handleAndroidSync);
    return () => {
      window.removeEventListener('unsulid-android-sync', handleAndroidSync);
      delete (window as any).onAndroidSoundSelected;
    };
  }, []);

  const handleChooseSoundClick = () => {
    setStatusMessage(null);
    const bridge = (window as any).AndroidBridge;
    if (bridge?.chooseNotificationSound) {
      try {
        bridge.chooseNotificationSound();
        return;
      } catch {}
    }
    fileInputRef.current?.click();
  };

  const handleWebFileSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > MAX_WEB_AUDIO_BYTES) {
      setStatusMessage({
        type: 'error',
        text: 'Audio file is too large for browser storage (max 2.5 MB). Please pick a shorter notification clip (.mp3 / .wav).',
      });
      e.target.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      try {
        const result = String(reader.result || '');
        localStorage.setItem(STORAGE_SOUND_DATA, result);
        localStorage.setItem(STORAGE_SOUND_NAME, file.name);
        setSelectedSoundName(file.name);
        setStatusMessage({
          type: 'success',
          text: `Saved "${file.name}" for browser order alerts! Tap Test Notification Sound to preview.`,
        });
      } catch {
        setStatusMessage({
          type: 'error',
          text: 'Could not store audio file in browser storage. Try a smaller .mp3/.wav file.',
        });
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleResetSound = () => {
    setStatusMessage(null);
    const bridge = (window as any).AndroidBridge;
    if (bridge?.resetNotificationSound) {
      try {
        bridge.resetNotificationSound();
        setSelectedSoundName('');
        setStatusMessage({
          type: 'success',
          text: 'Reset to built-in default notification sound.',
        });
        return;
      } catch {}
    }

    localStorage.removeItem(STORAGE_SOUND_DATA);
    localStorage.removeItem(STORAGE_SOUND_NAME);
    setSelectedSoundName('');
    setStatusMessage({
      type: 'success',
      text: 'Reset to built-in default notification sound.',
    });
  };

  const handleOpenAndroidNotifSettings = () => {
    const bridge = (window as any).AndroidBridge;
    if (bridge?.openNotificationSettings) {
      bridge.openNotificationSettings();
    }
  };

  const handleOpenAndroidBatterySettings = () => {
    const bridge = (window as any).AndroidBridge;
    if (bridge?.openBatterySettings) {
      bridge.openBatterySettings();
    }
  };

  return (
    <div className="space-y-8 max-w-4xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <span className="text-[10px] uppercase font-mono tracking-[0.25em] text-[#C6A15B] font-bold block mb-1">
            REAL-TIME ORDER ALERTS
          </span>
          <h1 className="font-serif text-3xl font-medium text-white tracking-tight">
            Notifications &amp; Sound
          </h1>
          <p className="text-xs text-white/50 font-sans mt-1">
            Configure your custom order ringtone, mobile push alerts, and live monitoring details
          </p>
        </div>

        <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/5 border border-white/10 text-[11px] font-mono text-[#C6A15B] self-start sm:self-center">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          {isAndroidApk ? 'ANDROID APK MODE' : 'WEB BROWSER MODE'}
        </span>
      </div>

      {/* Overview Detail Cards — Vercel Charcoal & Midnight Black + Subtle Burgundy Blend */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-[#0E1014] rounded-lg border border-white/[0.09] p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[11px] uppercase tracking-wider font-mono text-white/45">
              Active Sound
            </span>
            <Music className="w-4 h-4 text-[#E2B5BD]" />
          </div>
          <p className="text-sm font-medium text-white truncate">
            {selectedSoundName || 'Built-in Default Chime'}
          </p>
          <p className="text-[11px] text-white/45 mt-1">
            {selectedSoundName ? 'Custom audio file active' : 'Tap below to choose .mp3 / .wav'}
          </p>
        </div>

        <div className="bg-[#0E1014] rounded-lg border border-white/[0.09] p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[11px] uppercase tracking-wider font-mono text-white/45">
              Order Sync Speed
            </span>
            <Bell className="w-4 h-4 text-emerald-400" />
          </div>
          <p className="text-sm font-medium text-white">
            {isAndroidApk ? 'Instant SSE + 24×7 Sync' : 'Instant Live Stream (<1s)'}
          </p>
          <p className="text-[11px] text-white/45 mt-1">
            {isAndroidApk
              ? 'Zero-delay order push + overlapping burst chimes'
              : 'Zero-delay push alerts while tab is open'}
          </p>
        </div>

        <div className="bg-[#0E1014] rounded-lg border border-white/[0.09] p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[11px] uppercase tracking-wider font-mono text-white/45">
              Permission Status
            </span>
            <ShieldCheck
              className={`w-4 h-4 ${notifAllowed ? 'text-emerald-400' : 'text-[#F39CA8]'}`}
            />
          </div>
          <p className="text-sm font-medium text-white">
            {isAndroidApk
              ? notifAllowed
                ? 'Notifications Allowed'
                : 'Permission Needed'
              : 'Browser Audio Ready'}
          </p>
          <p className="text-[11px] text-white/45 mt-1">
            {isAndroidApk
              ? notifAllowed
                ? 'System lock-screen alerts active'
                : 'Enable in Android Settings below'
              : 'Click anywhere once to unlock audio'}
          </p>
        </div>
      </div>

      {/* Choose Notification Sound Section — Vercel Charcoal Frame + Burgundy Blend */}
      <div className="bg-[#0E1014] bg-gradient-to-br from-[#5B0F18]/18 via-transparent to-transparent rounded-lg border border-white/[0.1] border-t-2 border-t-[#7A1624] p-6 sm:p-7 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 text-[10px] uppercase font-mono tracking-[0.2em] text-[#E2B5BD] font-bold">
              <Sparkles className="w-3.5 h-3.5" />
              <span>CUSTOM ORDER RINGTONE</span>
            </div>
            <h2 className="font-serif text-2xl font-medium text-white">
              Choose Notification Sound
            </h2>
            <p className="text-xs text-white/60 leading-relaxed max-w-xl">
              Select any <span className="text-white font-medium">.mp3</span>,{' '}
              <span className="text-white font-medium">.wav</span>, or audio file from your{' '}
              {isAndroidApk ? 'phone storage (Downloads / Music)' : 'device'} — for example, your
              downloaded Shopify Cha-Ching sound. Every new order will play that exact sound.
            </p>
          </div>
        </div>

        {statusMessage && (
          <div
            className={`p-3.5 rounded-lg border text-xs flex items-center gap-2.5 ${
              statusMessage.type === 'success'
                ? 'bg-emerald-950/60 border-emerald-700/60 text-emerald-200'
                : 'bg-[#3A0911]/80 border-[#8D1B2B]/60 text-white'
            }`}
          >
            {statusMessage.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
            ) : (
              <AlertTriangle className="w-4 h-4 shrink-0 text-[#F39CA8]" />
            )}
            <span>{statusMessage.text}</span>
          </div>
        )}

        {/* Current Selection Bar */}
        <div className="p-4 rounded-md bg-[#08090B] border border-white/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-md bg-gradient-to-br from-[#5B0F18] to-[#26070B] text-white flex items-center justify-center shrink-0 border border-[#8D1B2B]/50">
              <Volume2 className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <span className="text-[10px] uppercase font-mono tracking-wider text-white/45 block">
                Currently Selected Audio
              </span>
              <strong className="text-sm text-white block truncate">
                {selectedSoundName || 'Default Built-in Chime'}
              </strong>
            </div>
          </div>

          <button
            type="button"
            onClick={() => playKaChingSound()}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-md bg-[#16181E] hover:border-white/25 border border-white/10 text-xs font-medium text-white transition-colors cursor-pointer shrink-0"
          >
            <Volume2 className="w-4 h-4 text-[#E2B5BD]" />
            <span>Test Selected Sound</span>
          </button>
        </div>

        {/* Hidden Web File Input */}
        <input
          ref={fileInputRef}
          type="file"
          accept="audio/*,.mp3,.wav,.ogg,.m4a"
          onChange={handleWebFileSelected}
          className="hidden"
        />

        {/* Primary Action Buttons */}
        <div className="flex flex-wrap items-center gap-3 pt-1">
          <button
            type="button"
            onClick={handleChooseSoundClick}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-white hover:bg-neutral-200 text-[#08090B] text-xs font-semibold transition-colors cursor-pointer"
          >
            <Upload className="w-4 h-4" />
            <span>Choose Notification Sound</span>
          </button>

          {selectedSoundName && (
            <button
              type="button"
              onClick={handleResetSound}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md bg-[#16181E] hover:border-white/25 border border-white/10 text-xs text-white/80 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Default Sound</span>
            </button>
          )}
        </div>
      </div>

      {/* Android App Controls (shown when inside APK) */}
      {isAndroidApk && (
        <div className="bg-[#141414] rounded-2xl border border-white/10 p-6 space-y-4">
          <div className="flex items-center gap-2.5">
            <Smartphone className="w-5 h-5 text-[#C6A15B]" />
            <h3 className="font-serif text-lg font-medium text-white">
              Android Device Permissions &amp; Background Reliability
            </h3>
          </div>
          <p className="text-xs text-white/60 leading-relaxed">
            For instant lock-screen alerts even when your phone stays idle in your pocket, make sure
            system notifications are enabled and Battery optimization is set to{' '}
            <strong className="text-white">Unrestricted</strong>.
          </p>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleOpenAndroidNotifSettings}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-medium text-white cursor-pointer"
            >
              <Bell className="w-3.5 h-3.5 text-[#C6A15B]" />
              <span>Open Notification Settings</span>
            </button>
            <button
              type="button"
              onClick={handleOpenAndroidBatterySettings}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-medium text-white cursor-pointer"
            >
              <BatteryCharging className="w-3.5 h-3.5 text-emerald-400" />
              <span>Battery / App Info</span>
            </button>
          </div>
        </div>
      )}

      {/* Details & Setup Guide */}
      <div className="bg-[#141414] rounded-2xl border border-white/10 p-6 space-y-4">
        <h3 className="font-serif text-lg font-medium text-white">
          How Order Notifications Work
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-white/65 leading-relaxed">
          <div className="p-4 rounded-xl bg-black/40 border border-white/5 space-y-1.5">
            <strong className="text-white block">1. Phone App (Live 24×7 Listener)</strong>
            <p>
              After signing in once, the UNSULID Admin app monitors{' '}
              <span className="text-[#C6A15B]">unsulid.com</span> every 15 seconds in the
              background. When a customer places a new order, your chosen custom sound rings with
              vibration and a lock-screen banner showing customer name and order total.
            </p>
          </div>
          <div className="p-4 rounded-xl bg-black/40 border border-white/5 space-y-1.5">
            <strong className="text-white block">2. Laptop / Desktop Browser</strong>
            <p>
              Keep any Admin page open on your laptop to see the live floating order alert banner
              and hear your selected sound. You can also mute or preview the sound anytime from the
              top control strip.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
