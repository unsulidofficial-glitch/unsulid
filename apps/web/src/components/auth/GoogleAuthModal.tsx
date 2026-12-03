'use client';

import React, { useState, useEffect } from 'react';
import { X, ShieldCheck, RefreshCw, AlertCircle, CheckCircle2 } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

export const GoogleLogo: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
    <path
      fill="#4285F4"
      d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
    />
    <path
      fill="#34A853"
      d="M12 24c3.3 0 6.08-1.09 8.105-2.96l-3.88-3.05c-1.08.72-2.45 1.16-4.225 1.16-3.25 0-6.01-2.19-6.99-5.14H1.01v3.14C3.05 21.2 7.23 24 12 24Z"
    />
    <path
      fill="#FBBC05"
      d="M5.01 14.01c-.25-.72-.39-1.49-.39-2.29s.14-1.57.39-2.29V6.29H1.01C.37 7.56 0 8.99 0 10.5c0 1.51.37 2.94 1.01 4.21l4-3.14v2.44Z"
    />
    <path
      fill="#EA4335"
      d="M12 4.75c1.79 0 3.4.61 4.67 1.81l3.5-3.5C18.07 1.19 15.3 0 12 0 7.23 0 3.05 2.8 1.01 6.29l4 3.14c.98-2.95 3.74-5.14 6.99-5.14Z"
    />
  </svg>
);

export const GoogleAuthModal: React.FC = () => {
  const {
    isAuthModalOpen,
    closeAuthModal,
    signInWithGoogle,
    authError,
    authSuccess,
    googleConfigured,
    destination,
  } = useAuth();
  const [redirecting, setRedirecting] = useState(false);

  useEffect(() => {
    if (!isAuthModalOpen) {
      setRedirecting(false);
    }
  }, [isAuthModalOpen]);

  if (!isAuthModalOpen) return null;

  const isUnavailable = googleConfigured === false;

  const handleGoogleContinue = async () => {
    setRedirecting(true);
    const started = await signInWithGoogle(destination || undefined);
    if (!started) {
      setRedirecting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in"
      onClick={closeAuthModal}
    >
      <div
        className="relative w-full max-w-md bg-[#FAF8F3] rounded-3xl border border-[#08090B]/15 shadow-2xl p-6 sm:p-8 overflow-hidden text-[#08090B]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={closeAuthModal}
          className="absolute top-4 right-4 p-2 text-[#08090B]/50 hover:text-[#08090B] transition-colors rounded-full hover:bg-black/5"
          aria-label="Close"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Brand Header */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-[#08090B] text-[#CDF22B] mb-3 shadow-md">
            <ShieldCheck className="w-6 h-6 stroke-[1.5]" />
          </div>
          <span className="block text-[10px] uppercase font-mono tracking-[0.25em] text-[#08090B]/60 font-semibold">
            UNSULID® FINE FRAGRANCES
          </span>
          <h2 className="font-serif text-2xl text-[#08090B] font-semibold mt-1">
            Sign In / Register
          </h2>
          <p className="font-sans text-xs text-[#08090B]/65 mt-1.5 max-w-xs mx-auto leading-relaxed">
            Continue with your Google account to access your profile, saved delivery addresses, and
            order history.
          </p>
        </div>

        {/* Success Alert */}
        {authSuccess && !authError && (
          <div className="mb-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-sans flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{authSuccess}</span>
          </div>
        )}

        {/* Friendly Error / Availability Alert */}
        {(authError || isUnavailable) && (
          <div className="mb-4 p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-sans flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
            <span>
              {authError || 'Google Sign-In is temporarily unavailable. Please try again later.'}
            </span>
          </div>
        )}

        {/* Continue with Google Button */}
        <div className="space-y-4">
          <button
            type="button"
            onClick={handleGoogleContinue}
            disabled={redirecting || isUnavailable}
            className="w-full py-3.5 px-4 rounded-full bg-[#08090B] text-[#FAF8F3] font-mono font-semibold text-xs uppercase tracking-[0.14em] hover:bg-[#17191E] transition-all flex items-center justify-center gap-3 shadow-md disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            {redirecting ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin text-[#CDF22B]" />
                <span>Connecting to Google...</span>
              </>
            ) : (
              <>
                <GoogleLogo className="w-5 h-5 shrink-0" />
                <span>Continue with Google</span>
                <span className="w-2 h-2 rounded-full bg-[#CDF22B]" />
              </>
            )}
          </button>

          <div className="flex items-center justify-center gap-2 text-[11px] font-sans text-[#08090B]/60 pt-1">
            <ShieldCheck className="w-3.5 h-3.5 text-[#08090B]" />
            <span>Secured with Google OAuth 2.0 &amp; HTTP-only sessions</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GoogleAuthModal;
