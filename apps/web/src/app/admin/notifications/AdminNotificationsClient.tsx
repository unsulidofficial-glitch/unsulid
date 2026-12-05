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
  Bluetooth,
} from 'lucide-react';
import { playKaChingSound, playLongStockAlertSound } from '@/components/admin/AdminOrderNotifier';

const STORAGE_SOUND_DATA = 'unsulid_custom_sound_data';
const STORAGE_SOUND_NAME = 'unsulid_custom_sound_name';
const STORAGE_ALERT_SOUND_DATA = 'unsulid_custom_alert_sound_data';
const STORAGE_ALERT_SOUND_NAME = 'unsulid_custom_alert_sound_name';
const MAX_WEB_AUDIO_BYTES = 2.5 * 1024 * 1024;

export default function AdminNotificationsClient() {
  const [isAndroidApk, setIsAndroidApk] = useState(false);
  const [notifAllowed, setNotifAllowed] = useState<boolean>(true);
  const [selectedSoundName, setSelectedSoundName] = useState<string>('');
  const [selectedAlertSoundName, setSelectedAlertSoundName] = useState<string>('');
  const [statusMessage, setStatusMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const alertFileInputRef = useRef<HTMLInputElement | null>(null);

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
        if (typeof bridge.getAlertSoundName === 'function') {
          setSelectedAlertSoundName(bridge.getAlertSoundName() || '');
        }
        if (typeof bridge.isNotificationsAllowed === 'function') {
          setNotifAllowed(Boolean(bridge.isNotificationsAllowed()));
        }
      } catch {}
    } else {
      setIsAndroidApk(false);
      setSelectedSoundName(localStorage.getItem(STORAGE_SOUND_NAME) || '');
      setSelectedAlertSoundName(localStorage.getItem(STORAGE_ALERT_SOUND_NAME) || '');
    }
  };

  useEffect(() => {
    syncStateFromEnvironment();

    const handleAndroidSync = (ev: any) => {
      if (ev?.detail?.soundName !== undefined) {
        setSelectedSoundName(ev.detail.soundName || '');
      }
      if (ev?.detail?.alertSoundName !== undefined) {
        setSelectedAlertSoundName(ev.detail.alertSoundName || '');
      }
      if (ev?.detail?.soundName === undefined && ev?.detail?.alertSoundName === undefined) {
        syncStateFromEnvironment();
      }
    };

    (window as any).onAndroidSoundSelected = (name: string) => {
      setSelectedSoundName(name || '');
      setStatusMessage({
        type: 'success',
        text: name
          ? `Sales sound updated to "${name}". Plays on BOTH Phone Speaker & Bluetooth!`
          : 'Sales sound reset to built-in Cha-Ching default.',
      });
    };

    (window as any).onAndroidAlertSoundSelected = (name: string) => {
      setSelectedAlertSoundName(name || '');
      setStatusMessage({
        type: 'success',
        text: name
          ? `Stock Alert sound updated to "${name}". Plays on BOTH Phone Speaker & Bluetooth!`
          : 'Stock Alert sound reset to built-in Alarm melody.',
      });
    };

    window.addEventListener('unsulid-android-sync', handleAndroidSync);
    return () => {
      window.removeEventListener('unsulid-android-sync', handleAndroidSync);
      delete (window as any).onAndroidSoundSelected;
      delete (window as any).onAndroidAlertSoundSelected;
    };
  }, []);

  const handleChooseSalesSoundClick = () => {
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

  const handleChooseAlertSoundClick = () => {
    setStatusMessage(null);
    const bridge = (window as any).AndroidBridge;
    if (bridge?.chooseAlertSound) {
      try {
        bridge.chooseAlertSound();
        return;
      } catch {}
    }
    alertFileInputRef.current?.click();
  };

  const handleWebFileSelected = (
    e: React.ChangeEvent<HTMLInputElement>,
    kind: 'sales' | 'alert'
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > MAX_WEB_AUDIO_BYTES) {
      setStatusMessage({
        type: 'error',
        text: 'Audio file exceeds 2.5 MB limit for browser storage. Choose a shorter .mp3 / .wav clip.',
      });
      e.target.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      try {
        const result = String(reader.result || '');
        if (kind === 'sales') {
          localStorage.setItem(STORAGE_SOUND_DATA, result);
          localStorage.setItem(STORAGE_SOUND_NAME, file.name);
          setSelectedSoundName(file.name);
          setStatusMessage({
            type: 'success',
            text: `Saved "${file.name}" for Sales notifications!`,
          });
        } else {
          localStorage.setItem(STORAGE_ALERT_SOUND_DATA, result);
          localStorage.setItem(STORAGE_ALERT_SOUND_NAME, file.name);
          setSelectedAlertSoundName(file.name);
          setStatusMessage({
            type: 'success',
            text: `Saved "${file.name}" for Stock Alert milestones (60%, 40%, <40% repeats)!`,
          });
        }
      } catch {
        setStatusMessage({
          type: 'error',
          text: 'Could not store audio file in browser storage. Try a smaller file.',
        });
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleResetSalesSound = () => {
    setStatusMessage(null);
    const bridge = (window as any).AndroidBridge;
    if (bridge?.resetNotificationSound) {
      try {
        bridge.resetNotificationSound();
        setSelectedSoundName('');
        return;
      } catch {}
    }
    localStorage.removeItem(STORAGE_SOUND_DATA);
    localStorage.removeItem(STORAGE_SOUND_NAME);
    setSelectedSoundName('');
    setStatusMessage({ type: 'success', text: 'Sales sound reset to built-in default.' });
  };

  const handleResetAlertSound = () => {
    setStatusMessage(null);
    const bridge = (window as any).AndroidBridge;
    if (bridge?.resetAlertSound) {
      try {
        bridge.resetAlertSound();
        setSelectedAlertSoundName('');
        return;
      } catch {}
    }
    localStorage.removeItem(STORAGE_ALERT_SOUND_DATA);
    localStorage.removeItem(STORAGE_ALERT_SOUND_NAME);
    setSelectedAlertSoundName('');
    setStatusMessage({ type: 'success', text: 'Stock Alert sound reset to built-in alarm.' });
  };

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/25 pb-5">
        <div>
          <span className="text-[10px] uppercase font-mono tracking-[0.25em] text-[#f20b18] font-bold block mb-1">
            AUDIO &amp; STOCK ALERT CONTROL
          </span>
          <h1 className="font-serif text-3xl font-semibold text-white tracking-tight">
            Notifications &amp; Dual Audio
          </h1>
          <p className="text-xs text-white/60 font-sans mt-1">
            Configure distinct Sales Order Cha-Ching audio &amp; Stock Milestone Alert ringtones.
          </p>
        </div>

        <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-md bg-black border border-white/25 text-[11px] font-mono text-white self-start sm:self-center">
          <Bluetooth className="w-3.5 h-3.5 text-[#f20b18]" />
          <span>{isAndroidApk ? 'SPEAKER + BLUETOOTH DUAL ALARM' : 'WEB BROWSER MODE'}</span>
        </span>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-black rounded-md border border-white/25 p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] uppercase tracking-wider font-mono text-white/55">
              1. Sales Sound
            </span>
            <Music className="w-4 h-4 text-emerald-400" />
          </div>
          <p className="text-sm font-medium text-white truncate">
            {selectedSoundName || 'Built-in Cha-Ching'}
          </p>
          <p className="text-[11px] text-white/50 mt-1">Plays on genuine buyer orders</p>
        </div>

        <div className="bg-black rounded-md border border-white/25 p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] uppercase tracking-wider font-mono text-white/55">
              2. Stock Alert Sound
            </span>
            <AlertTriangle className="w-4 h-4 text-[#f20b18]" />
          </div>
          <p className="text-sm font-medium text-white truncate">
            {selectedAlertSoundName || 'Built-in Urgent Alarm'}
          </p>
          <p className="text-[11px] text-white/50 mt-1">60% • 40% • Repeats &lt;40% every 5%</p>
        </div>

        <div className="bg-black rounded-md border border-white/25 p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] uppercase tracking-wider font-mono text-white/55">
              Speaker + Buds Route
            </span>
            <ShieldCheck className={`w-4 h-4 ${notifAllowed ? 'text-emerald-400' : 'text-[#f20b18]'}`} />
          </div>
          <p className="text-sm font-medium text-white">
            {isAndroidApk ? (notifAllowed ? 'Alarm Dual Output ON' : 'Allow Notifications') : 'Browser Audio Ready'}
          </p>
          <p className="text-[11px] text-white/50 mt-1">
            Rings outside on speaker &amp; inside Bluetooth
          </p>
        </div>
      </div>

      {statusMessage && (
        <div
          className={`p-3.5 rounded-md border text-xs flex items-center gap-2.5 bg-black ${
            statusMessage.type === 'success'
              ? 'border-emerald-500 text-white'
              : 'border-[#f20b18] text-white'
          }`}
        >
          {statusMessage.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
          ) : (
            <AlertTriangle className="w-4 h-4 shrink-0 text-[#f20b18]" />
          )}
          <span>{statusMessage.text}</span>
        </div>
      )}

      {/* SECTION 1: SALES / ORDER SOUND */}
      <div className="bg-black rounded-md border border-white/25 border-t-2 border-t-emerald-500 p-6 space-y-5">
        <div>
          <div className="inline-flex items-center gap-2 text-[10px] uppercase font-mono tracking-[0.2em] text-emerald-400 font-bold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>1. SALES ORDER RINGTONE</span>
          </div>
          <h2 className="font-serif text-2xl font-medium text-white mt-1">
            Sales Notification Sound
          </h2>
          <p className="text-xs text-white/65 leading-relaxed mt-1">
            Plays every time a genuine buyer places a new order. Routed on Android Alarm stream so it rings on both phone speaker and Bluetooth earbuds even when locked.
          </p>
        </div>

        <div className="p-4 rounded-md bg-black border border-white/25 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-md bg-emerald-500 text-black flex items-center justify-center shrink-0">
              <Volume2 className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <span className="text-[10px] uppercase font-mono tracking-wider text-white/50 block">
                Selected Sales Audio
              </span>
              <strong className="text-sm text-white block truncate">
                {selectedSoundName || 'Default Built-in Cha-Ching'}
              </strong>
            </div>
          </div>

          <button
            type="button"
            onClick={() => playKaChingSound()}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-md bg-black hover:bg-white/10 border border-white/30 text-xs font-medium text-white transition-colors cursor-pointer shrink-0"
          >
            <Volume2 className="w-4 h-4 text-emerald-400" />
            <span>Test Sales Sound</span>
          </button>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="audio/*,.mp3,.wav,.ogg,.m4a"
          onChange={(e) => handleWebFileSelected(e, 'sales')}
          className="hidden"
        />

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleChooseSalesSoundClick}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-white hover:bg-neutral-200 text-black text-xs font-bold transition-colors cursor-pointer"
          >
            <Upload className="w-4 h-4 text-emerald-600" />
            <span>Choose Sales Sound</span>
          </button>

          {selectedSoundName && (
            <button
              type="button"
              onClick={handleResetSalesSound}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md bg-black hover:bg-white/10 border border-white/30 text-xs text-white transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Default Sales Sound</span>
            </button>
          )}
        </div>
      </div>

      {/* SECTION 2: STOCK ALERT SOUND (Right below Sales Sound!) */}
      <div className="bg-black rounded-md border border-white/25 border-t-2 border-t-[#f20b18] p-6 space-y-5">
        <div>
          <div className="inline-flex items-center gap-2 text-[10px] uppercase font-mono tracking-[0.2em] text-[#f20b18] font-bold">
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>2. STOCK THRESHOLD ALERT RINGTONE</span>
          </div>
          <h2 className="font-serif text-2xl font-medium text-white mt-1">
            Stock Alert Sound
          </h2>
          <p className="text-xs text-white/65 leading-relaxed mt-1">
            Separate sound from Sales Sound: rings once at <strong className="text-white">60% stock left</strong> (40% sold), once at <strong className="text-white">40% left</strong>, and repeats every <strong className="text-[#f20b18]">5% drop below 40%</strong> until you tap <strong className="text-emerald-400">Got It</strong>.
          </p>
        </div>

        <div className="p-4 rounded-md bg-black border border-white/25 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-md bg-[#f20b18] text-white flex items-center justify-center shrink-0">
              <Volume2 className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <span className="text-[10px] uppercase font-mono tracking-wider text-white/50 block">
                Selected Stock Alert Audio
              </span>
              <strong className="text-sm text-white block truncate">
                {selectedAlertSoundName || 'Default Built-in Urgent Alarm Melody'}
              </strong>
            </div>
          </div>

          <button
            type="button"
            onClick={() => playLongStockAlertSound()}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-md bg-black hover:bg-white/10 border border-white/30 text-xs font-medium text-white transition-colors cursor-pointer shrink-0"
          >
            <Volume2 className="w-4 h-4 text-[#f20b18]" />
            <span>Test Alert Sound</span>
          </button>
        </div>

        <input
          ref={alertFileInputRef}
          type="file"
          accept="audio/*,.mp3,.wav,.ogg,.m4a"
          onChange={(e) => handleWebFileSelected(e, 'alert')}
          className="hidden"
        />

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleChooseAlertSoundClick}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-[#f20b18] hover:bg-[#d90915] text-white text-xs font-bold transition-colors cursor-pointer"
          >
            <Upload className="w-4 h-4 text-white" />
            <span>Choose Alert Sound</span>
          </button>

          {selectedAlertSoundName && (
            <button
              type="button"
              onClick={handleResetAlertSound}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md bg-black hover:bg-white/10 border border-white/30 text-xs text-white transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Default Alert Sound</span>
            </button>
          )}
        </div>
      </div>

      {/* Android APK Permissions */}
      {isAndroidApk && (
        <div className="bg-black rounded-md border border-white/25 p-6 space-y-4">
          <div className="flex items-center gap-2.5">
            <Smartphone className="w-5 h-5 text-[#f20b18]" />
            <h3 className="font-serif text-lg font-medium text-white">
              Android Speaker + Bluetooth &amp; Background Reliability
            </h3>
          </div>
          <p className="text-xs text-white/65 leading-relaxed">
            Both Sales and Alert tones use Android&apos;s <strong className="text-white">Alarm audio stream</strong> so they ring simultaneously from your phone&apos;s outer speaker and any connected Bluetooth earbuds. Keep Battery set to <strong className="text-white">Unrestricted</strong>.
          </p>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => (window as any).AndroidBridge?.openNotificationSettings?.()}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md bg-black hover:bg-white/10 border border-white/30 text-xs font-medium text-white cursor-pointer"
            >
              <Bell className="w-3.5 h-3.5 text-[#f20b18]" />
              <span>Open Notification Settings</span>
            </button>
            <button
              type="button"
              onClick={() => (window as any).AndroidBridge?.openBatterySettings?.()}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md bg-black hover:bg-white/10 border border-white/30 text-xs font-medium text-white cursor-pointer"
            >
              <BatteryCharging className="w-3.5 h-3.5 text-emerald-400" />
              <span>Battery / App Info</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
