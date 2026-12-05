'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ShieldAlert, ArrowRight, ArrowLeft, RefreshCw } from 'lucide-react';
import { api } from '@/lib/api';

export default function ResetAccessWithoutPasscodePage() {
  const [processing, setProcessing] = useState(false);

  const handleResetAndReLogin = async () => {
    setProcessing(true);
    try {
      const bridge = typeof window !== 'undefined' ? (window as any).AndroidBridge : null;
      if (bridge?.resetLockAndLogout) {
        bridge.resetLockAndLogout();
      }
      await api.admin.logout();
    } catch {
    } finally {
      if (typeof window !== 'undefined') {
        localStorage.removeItem('unsulid_admin_token');
        document.cookie = 'unsulid_admin_token=; path=/; max-age=0; SameSite=Lax';
        window.location.replace('/admin/login');
      }
    }
  };

  return (
    <div className="min-h-[70vh] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-black border border-white/35 rounded-lg p-7 text-white text-center space-y-5 shadow-2xl">
        <div className="w-14 h-14 rounded-full bg-[#f20b18]/15 border border-[#f20b18] text-[#f20b18] flex items-center justify-center mx-auto">
          <ShieldAlert className="w-7 h-7" />
        </div>

        <div className="space-y-2">
          <span className="text-[10px] font-mono uppercase tracking-[0.25em] text-[#f20b18] font-bold block">
            RECOVERY ACCESS
          </span>
          <h1 className="font-serif text-2xl font-semibold text-white">
            Without Passcode — Please Login Again
          </h1>
          <p className="text-xs text-white/70 leading-relaxed">
            For partner security, forgotten 8-digit passcodes cannot be viewed or recovered. Continuing below clears this device&apos;s local PIN lock and opens fresh administrator email &amp; password authentication.
          </p>
        </div>

        <div className="flex flex-col gap-2.5 pt-2">
          <button
            type="button"
            disabled={processing}
            onClick={handleResetAndReLogin}
            className="w-full py-3 rounded-md bg-[#f20b18] hover:bg-[#d90915] text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer"
          >
            {processing ? (
              <RefreshCw className="w-4 h-4 animate-spin" />
            ) : (
              <>
                <span>Reset Lock &amp; Login Again</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>

          <Link
            href="/admin/account"
            className="w-full py-2.5 rounded-md border border-white/30 text-white text-xs font-semibold hover:bg-white/10 flex items-center justify-center gap-1.5"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Account Settings</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
