'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ShieldCheck,
  Fingerprint,
  KeyRound,
  Smartphone,
  CheckCircle2,
  AlertCircle,
  Lock,
  Unlock,
  Mail,
  LogOut,
} from 'lucide-react';
import { api } from '@/lib/api';

export default function AdminAccountClient() {
  const [admin, setAdmin] = useState<any | null>(null);
  const [devices, setDevices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [isAndroidApk, setIsAndroidApk] = useState(false);
  const [deviceInfo, setDeviceInfo] = useState<any | null>(null);
  const [hasPasscode, setHasPasscode] = useState(false);
  const [fingerprintEnabled, setFingerprintEnabled] = useState(false);
  const [biometricSupported, setBiometricSupported] = useState(false);

  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [statusMsg, setStatusMsg] = useState<{ text: string; isError: boolean } | null>(null);

  const loadAccountData = () => {
    setLoading(true);
    Promise.allSettled([api.admin.me(), api.admin.getDevices()])
      .then(([meRes, devRes]) => {
        if (meRes.status === 'fulfilled' && meRes.value?.admin) {
          setAdmin(meRes.value.admin);
        }
        if (devRes.status === 'fulfilled' && devRes.value?.devices) {
          setDevices(devRes.value.devices);
        }
      })
      .finally(() => setLoading(false));
  };

  const syncBridgeSecurityState = () => {
    if (typeof window === 'undefined') return;
    const bridge = (window as any).AndroidBridge;
    setIsAndroidApk(Boolean(bridge));
    if (bridge) {
      try {
        if (bridge.getSecurityStatus) {
          const sec = JSON.parse(bridge.getSecurityStatus());
          setHasPasscode(Boolean(sec?.hasPasscode));
          setFingerprintEnabled(Boolean(sec?.fingerprintEnabled));
          setBiometricSupported(Boolean(sec?.biometricSupported));
        }
        if (bridge.getDeviceInfo) {
          setDeviceInfo(JSON.parse(bridge.getDeviceInfo()));
        }
      } catch {}
    }
  };

  useEffect(() => {
    loadAccountData();
    syncBridgeSecurityState();
  }, []);

  const handleSavePasscode = (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg(null);
    if (!/^\d{4}$/.test(newPin)) {
      setStatusMsg({ text: 'Passcode must be exactly 4 digits.', isError: true });
      return;
    }
    if (newPin !== confirmPin) {
      setStatusMsg({ text: 'Passcode and Confirm Passcode do not match.', isError: true });
      return;
    }

    const bridge = (window as any).AndroidBridge;
    if (bridge?.setDevicePasscode) {
      const ok = bridge.setDevicePasscode(newPin);
      if (ok) {
        setHasPasscode(true);
        setNewPin('');
        setConfirmPin('');
        setStatusMsg({
          text: '4-digit device passcode saved privately on this phone.',
          isError: false,
        });
      } else {
        setStatusMsg({ text: 'Failed to save device passcode.', isError: true });
      }
    }
  };

  const handleClearPasscode = () => {
    const bridge = (window as any).AndroidBridge;
    if (bridge?.clearDevicePasscode) {
      bridge.clearDevicePasscode();
      setHasPasscode(false);
      setStatusMsg({ text: '4-digit passcode removed on this device.', isError: false });
    }
  };

  const handleToggleFingerprint = () => {
    const bridge = (window as any).AndroidBridge;
    if (!bridge?.setFingerprintEnabled) return;
    const next = !fingerprintEnabled;
    const ok = bridge.setFingerprintEnabled(next);
    if (ok) {
      setFingerprintEnabled(next);
      setStatusMsg({
        text: next ? 'Fingerprint unlock enabled for this device.' : 'Fingerprint unlock disabled.',
        isError: false,
      });
    } else {
      setStatusMsg({
        text: 'Biometric / fingerprint hardware is not enrolled on this phone.',
        isError: true,
      });
    }
  };

  const handleTestLockNow = () => {
    const bridge = (window as any).AndroidBridge;
    if (bridge?.lockAppNow) {
      bridge.lockAppNow();
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="pb-4 border-b border-white/25 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] uppercase font-mono tracking-[0.25em] text-[#f20b18] font-bold block mb-1">
            SECURITY &amp; IDENTITY
          </span>
          <h1 className="font-serif text-3xl font-semibold text-white">Account &amp; Device Lock</h1>
          <p className="text-xs text-white/60 font-sans mt-1">
            Persistent device session, active partner devices, and local fingerprint / 4-digit passcode protection.
          </p>
        </div>

        <Link
          href="/admin/account/reset-access"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-black border border-white/30 hover:border-[#f20b18] text-xs font-mono text-white transition-colors self-start sm:self-center"
        >
          <Unlock className="w-3.5 h-3.5 text-[#f20b18]" />
          <span>Forgot Passcode / Re-Login</span>
        </Link>
      </div>

      {statusMsg && (
        <div
          className={`p-3.5 rounded-md text-xs font-sans flex items-center gap-2 border ${
            statusMsg.isError ? 'bg-black border-[#f20b18] text-white' : 'bg-black border-emerald-500 text-white'
          }`}
        >
          {statusMsg.isError ? (
            <AlertCircle className="w-4 h-4 shrink-0 text-[#f20b18]" />
          ) : (
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
          )}
          <span>{statusMsg.text}</span>
        </div>
      )}

      {/* Signed-In Partner Card */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 p-6 rounded-md bg-black border border-white/25 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-white/20">
            <div className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-[#f20b18]" />
              <h2 className="font-serif text-xl font-semibold text-white">Login Information</h2>
            </div>
            <span className="px-2 py-0.5 rounded bg-emerald-500/20 border border-emerald-500/50 text-emerald-400 text-[10px] font-mono font-bold">
              PERSISTENT ACTIVE
            </span>
          </div>

          <div className="space-y-3 text-xs">
            <div className="p-3.5 rounded-md bg-black border border-white/20">
              <span className="text-[10px] font-mono uppercase text-white/50 block">
                Authorized Email
              </span>
              <strong className="text-sm text-white font-mono">
                {loading ? 'Loading...' : admin?.email || 'unsulid@gmail.com'}
              </strong>
            </div>

            <div className="p-3.5 rounded-md bg-black border border-white/20">
              <span className="text-[10px] font-mono uppercase text-white/50 block">
                Role &amp; Access Level
              </span>
              <strong className="text-xs text-[#f20b18] font-mono uppercase">
                {admin?.role || 'SUPER_ADMIN'}
              </strong>
            </div>

            {deviceInfo && (
              <div className="p-3.5 rounded-md bg-black border border-white/20">
                <span className="text-[10px] font-mono uppercase text-white/50 block">
                  This Device
                </span>
                <strong className="text-xs text-white block">
                  {deviceInfo.deviceName} ({deviceInfo.platform})
                </strong>
              </div>
            )}

            <p className="text-[11px] text-white/55 leading-relaxed">
              Your session stays active permanently inside your authenticated APK so you don&apos;t have to enter credentials every time. Strangers on the public website still cannot enter without authenticating.
            </p>
          </div>
        </div>

        {/* Local Device Lock: Fingerprint + 4-Digit Passcode (APK Only or Info Notice) */}
        <div className="lg:col-span-7 p-6 rounded-md bg-black border border-white/25 space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-white/20">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#f20b18]" />
              <h2 className="font-serif text-xl font-semibold text-white">
                Device Fingerprint &amp; 4-Digit Passcode
              </h2>
            </div>
            {(hasPasscode || fingerprintEnabled) && isAndroidApk && (
              <button
                type="button"
                onClick={handleTestLockNow}
                className="px-3 py-1 rounded bg-white text-black text-[11px] font-bold hover:bg-neutral-200 cursor-pointer inline-flex items-center gap-1"
              >
                <Lock className="w-3 h-3" />
                <span>Lock Screen Now</span>
              </button>
            )}
          </div>

          {!isAndroidApk ? (
            <div className="p-4 rounded-md border border-white/20 text-xs text-white/75 space-y-2">
              <p className="font-semibold text-white">
                Fingerprint &amp; 4-Digit Device Passcode run privately inside UNSULID-Admin.apk
              </p>
              <p className="text-white/60">
                Each phone keeps its own independent Fingerprint &amp; 4-digit passcode hashed locally on that device. Passcodes are never transmitted to or displayed on the server.
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              {/* Fingerprint Toggle */}
              <div className="p-4 rounded-md bg-black border border-white/25 flex items-center justify-between gap-4">
                <div className="flex items-start gap-3">
                  <Fingerprint className="w-5 h-5 text-[#f20b18] shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-xs text-white block">Biometric / Fingerprint Unlock</strong>
                    <span className="text-[11px] text-white/60 block">
                      {biometricSupported
                        ? 'Unlock UNSULID Admin immediately with your phone fingerprint sensor.'
                        : 'Set up a fingerprint in Android Settings to enable biometric unlock.'}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleToggleFingerprint}
                  className={`px-3.5 py-2 rounded text-xs font-mono font-bold cursor-pointer shrink-0 border ${
                    fingerprintEnabled
                      ? 'bg-emerald-500 text-black border-emerald-500'
                      : 'bg-black text-white border-white/35 hover:border-white'
                  }`}
                >
                  {fingerprintEnabled ? 'ENABLED' : 'ENABLE'}
                </button>
              </div>

              {/* 4-Digit Passcode Setup */}
              <form onSubmit={handleSavePasscode} className="p-4 rounded-md bg-black border border-white/25 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <KeyRound className="w-4 h-4 text-[#f20b18]" />
                    <strong className="text-xs text-white">
                      {hasPasscode ? 'Update 4-Digit Device Passcode' : 'Set 4-Digit Device Passcode'}
                    </strong>
                  </div>
                  {hasPasscode && (
                    <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 text-[10px] font-mono font-bold">
                      PIN SET
                    </span>
                  )}
                </div>

                <p className="text-[11px] text-white/60">
                  Stored privately on this phone only. Entering the wrong 4-digit passcode 4 times automatically logs this device out.
                </p>

                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="password"
                    inputMode="numeric"
                    maxLength={4}
                    pattern="\d{4}"
                    value={newPin}
                    onChange={(e) => setNewPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
                    placeholder="New 4-digit PIN"
                    className="bg-black border border-white/25 rounded-md px-3 py-2 text-xs text-white font-mono tracking-[0.4em] text-center focus:outline-none focus:border-white"
                  />
                  <input
                    type="password"
                    inputMode="numeric"
                    maxLength={4}
                    pattern="\d{4}"
                    value={confirmPin}
                    onChange={(e) => setConfirmPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
                    placeholder="Confirm 4 digits"
                    className="bg-black border border-white/25 rounded-md px-3 py-2 text-xs text-white font-mono tracking-[0.4em] text-center focus:outline-none focus:border-white"
                  />
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="submit"
                    className="px-4 py-2 rounded bg-white text-black text-xs font-bold hover:bg-neutral-200 cursor-pointer"
                  >
                    {hasPasscode ? 'Change 4-Digit PIN' : 'Enable 4-Digit PIN'}
                  </button>
                  {hasPasscode && (
                    <button
                      type="button"
                      onClick={handleClearPasscode}
                      className="px-4 py-2 rounded border border-[#f20b18] text-[#f20b18] text-xs font-bold hover:bg-[#f20b18] hover:text-white cursor-pointer"
                    >
                      Remove PIN
                    </button>
                  )}
                </div>
              </form>
            </div>
          )}
        </div>
      </div>

      {/* Connected Devices Registry (Never shows or exposes passcodes) */}
      <div className="p-6 rounded-md bg-black border border-white/25 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-white/20">
          <div className="flex items-center gap-2">
            <Smartphone className="w-4 h-4 text-[#f20b18]" />
            <h2 className="font-serif text-xl font-semibold text-white">
              Logged-In Devices ({devices.length})
            </h2>
          </div>
          <span className="text-[10px] font-mono text-white/50">
            Device passcodes are private &amp; never displayed
          </span>
        </div>

        {devices.length === 0 ? (
          <p className="text-xs text-white/50 py-4 text-center">
            No active device entries recorded yet.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {devices.map((dev) => (
              <div
                key={`${dev.deviceId}-${dev.adminEmail}`}
                className="p-4 rounded-md bg-black border border-white/20 space-y-1.5 text-xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <strong className="text-white truncate">{dev.deviceName}</strong>
                  <span className="px-2 py-0.5 rounded bg-[#f20b18] text-white text-[9px] font-mono font-bold">
                    {dev.platform || 'APK'}
                  </span>
                </div>
                <span className="text-[11px] font-mono text-emerald-400 block truncate">
                  {dev.adminEmail}
                </span>
                <span className="text-[10px] font-mono text-white/50 block">
                  Last active:{' '}
                  {new Date(dev.lastSeenAt).toLocaleString('en-IN', {
                    day: 'numeric',
                    month: 'short',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                  {dev.appVersion ? ` • v${dev.appVersion}` : ''}
                </span>
              </div>
            ))}
          </div>
        )}

        <div className="pt-2 border-t border-white/15 flex items-center justify-between text-xs">
          <span className="text-white/60">
            Need to sign out this device completely?
          </span>
          <button
            type="button"
            onClick={async () => {
              await api.admin.logout();
              window.location.replace('/admin/login');
            }}
            className="inline-flex items-center gap-1.5 text-[#f20b18] font-mono font-bold hover:underline cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out Device</span>
          </button>
        </div>
      </div>
    </div>
  );
}
