'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  User,
  CheckCircle2,
  ArrowLeft,
  RefreshCw,
  AlertCircle,
  MapPin,
  ShieldCheck,
  LogOut,
  Pencil,
  Phone,
  Mail,
  ArrowRight,
} from 'lucide-react';
import Container from '@/components/ui/Container';
import { useAuth } from '@/context/AuthContext';
import { GoogleLogo } from '@/components/auth/GoogleAuthModal';

export default function ProfilePage() {
  const {
    user,
    isAuthenticated,
    isLoading,
    updateProfile,
    signInWithGoogle,
    logout,
    authSuccess,
    authError,
    googleConfigured,
  } = useAuth();
  const [signingIn, setSigningIn] = useState(false);

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [pinCode, setPinCode] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [initializedMode, setInitializedMode] = useState(false);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      setName(user.name || '');
      setPhone(user.phone ? user.phone.replace(/^\+91/, '') : '');
      setAddress(user.address || '');
      setCity(user.city || '');
      setState(user.state || '');
      setPinCode(user.pinCode || '');

      if (!initializedMode) {
        const hasSavedDetails = Boolean(
          user.phone && user.address && user.city && user.state && user.pinCode
        );
        const urlParams =
          typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
        const isSetupFlow = urlParams?.get('setup') === '1';

        // Show form automatically ONLY for new/incomplete profiles; returning users see their saved details first
        setIsEditing(!hasSavedDetails || isSetupFlow);
        setInitializedMode(true);

        if (isSetupFlow && typeof window !== 'undefined') {
          const cleanUrl = new URL(window.location.href);
          cleanUrl.searchParams.delete('setup');
          window.history.replaceState({}, '', cleanUrl.pathname + cleanUrl.search + cleanUrl.hash);
        }
      }
    }
  }, [user, initializedMode]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSuccess(false);

    const cleanPhone = phone.replace(/\D/g, '');
    if (cleanPhone && !/^[6789]\d{9}$/.test(cleanPhone)) {
      setError('Please enter a valid 10-digit Indian mobile number, or leave it blank.');
      setSaving(false);
      return;
    }

    const cleanPin = pinCode.trim();
    if (cleanPin && !/^[1-9][0-9]{5}$/.test(cleanPin)) {
      setError('Please enter a valid 6-digit Indian PIN code, or leave it blank.');
      setSaving(false);
      return;
    }

    try {
      await updateProfile({
        name: name.trim(),
        phone: cleanPhone,
        address: address.trim(),
        city: city.trim(),
        state: state.trim(),
        pinCode: cleanPin,
      });
      setSuccess(true);
      setIsEditing(false);
      setTimeout(() => setSuccess(false), 4000);
    } catch (err: any) {
      setError(err.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="py-20 bg-[#FAF6F0] min-h-[60vh] flex items-center justify-center">
        <RefreshCw className="w-7 h-7 animate-spin text-[#5B0F18]" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="py-20 bg-[#FAF6F0] min-h-[65vh] flex items-center justify-center">
        <Container className="max-w-md mx-auto text-center">
          <div className="bg-white rounded-3xl border border-[#E6D9C9] p-8 shadow-sm">
            <div className="w-14 h-14 rounded-full bg-[#5B0F18]/10 text-[#5B0F18] flex items-center justify-center mx-auto mb-4">
              <User className="w-7 h-7" />
            </div>
            <h1 className="font-serif text-2xl text-[#0B0B0B] mb-2">My Profile</h1>
            <p className="text-xs text-[#8B8178] font-sans mb-6 leading-relaxed">
              Sign in with Google to view your profile details and save your contact and delivery
              information.
            </p>

            {(authError || googleConfigured === false) && (
              <div className="mb-4 p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-sans flex items-start gap-2 text-left">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
                <span>
                  {authError || 'Google Sign-In is temporarily unavailable. Please try again later.'}
                </span>
              </div>
            )}

            <button
              type="button"
              disabled={signingIn || googleConfigured === false}
              onClick={async () => {
                setSigningIn(true);
                const started = await signInWithGoogle('/account');
                if (!started) setSigningIn(false);
              }}
              className="w-full py-3.5 px-6 rounded-xl bg-white border border-[#D5C7B7] text-[#0B0B0B] text-sm font-sans font-semibold hover:border-[#5B0F18] transition-all flex items-center justify-center gap-3 shadow-sm disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              <GoogleLogo className="w-5 h-5" />
              <span>{signingIn ? 'Connecting to Google...' : 'Continue with Google'}</span>
            </button>
          </div>
        </Container>
      </div>
    );
  }

  return (
    <div className="py-10 lg:py-16 bg-[#FAF6F0] min-h-screen text-[#0B0B0B]">
      <Container className="max-w-2xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <Link
            href="/account"
            className="inline-flex items-center gap-1.5 text-xs font-sans text-[#8B8178] hover:text-[#5B0F18] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Account Overview</span>
          </Link>

          <button
            onClick={() => logout()}
            className="inline-flex items-center gap-1.5 text-xs font-sans text-[#8B8178] hover:text-red-700 transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Logout</span>
          </button>
        </div>

        <div className="p-6 sm:p-8 rounded-3xl bg-white border border-[#E6D9C9] shadow-sm">
          {/* Google Identity Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-6 border-b border-[#E6D9C9]">
            <div className="flex items-center gap-4">
              {user?.avatarUrl ? (
                <img
                  src={user.avatarUrl}
                  alt={user.name || 'Google Profile Photo'}
                  referrerPolicy="no-referrer"
                  className="w-16 h-16 rounded-full object-cover border-2 border-[#C6A15B] shadow-sm shrink-0"
                />
              ) : (
                <div className="w-16 h-16 rounded-full bg-[#5B0F18] text-[#C6A15B] flex items-center justify-center font-serif text-2xl font-bold shrink-0">
                  {(user?.name ? user.name[0] : user?.email ? user.email[0] : 'U').toUpperCase()}
                </div>
              )}
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="font-serif text-2xl text-[#0B0B0B] font-medium">
                    {isEditing && (!user?.phone || !user?.address)
                      ? 'Complete Your Profile'
                      : 'My Profile'}
                  </h1>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-[10px] font-sans font-semibold text-emerald-700">
                    <ShieldCheck className="w-3 h-3" />
                    Google Verified
                  </span>
                </div>
                <p className="text-xs text-[#8B8178] font-sans mt-0.5">
                  {isEditing
                    ? 'Add or update your contact and delivery details below'
                    : 'Your saved Google profile and checkout contact details'}
                </p>
              </div>
            </div>

            {!isEditing && (
              <button
                type="button"
                onClick={() => setIsEditing(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#5B0F18] text-[#5B0F18] text-xs font-sans font-semibold hover:bg-[#5B0F18] hover:text-white transition-colors self-start sm:self-center cursor-pointer"
              >
                <Pencil className="w-3.5 h-3.5" />
                <span>Edit Profile</span>
              </button>
            )}
          </div>

          {authSuccess && (
            <div className="mb-5 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-sans flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{authSuccess}</span>
            </div>
          )}

          {success && (
            <div className="mb-5 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-sans flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>Your profile information has been saved to your account.</span>
            </div>
          )}

          {(error || authError) && (
            <div className="mb-5 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-sans flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error || authError}</span>
            </div>
          )}

          {!isEditing ? (
            /* Returning User Saved Profile Details View */
            <div className="space-y-5 text-xs font-sans">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-[#FAF6F0] border border-[#E6D9C9]">
                  <span className="text-[10px] uppercase tracking-wider text-[#8B8178] font-semibold block mb-1">
                    Full Name
                  </span>
                  <strong className="text-sm text-[#0B0B0B] font-medium">
                    {user?.name || 'Not provided'}
                  </strong>
                </div>

                <div className="p-4 rounded-2xl bg-[#FAF6F0] border border-[#E6D9C9]">
                  <span className="text-[10px] uppercase tracking-wider text-[#8B8178] font-semibold flex items-center gap-1 mb-1">
                    <Mail className="w-3 h-3 text-[#5B0F18]" />
                    Google Email
                  </span>
                  <strong className="text-sm text-[#0B0B0B] font-mono break-all">
                    {user?.email || '—'}
                  </strong>
                </div>

                <div className="p-4 rounded-2xl bg-[#FAF6F0] border border-[#E6D9C9]">
                  <span className="text-[10px] uppercase tracking-wider text-[#8B8178] font-semibold flex items-center gap-1 mb-1">
                    <Phone className="w-3 h-3 text-[#5B0F18]" />
                    Mobile Number
                  </span>
                  <strong className="text-sm text-[#0B0B0B] font-mono">
                    {user?.phone || 'Not provided yet'}
                  </strong>
                </div>

                <div className="p-4 rounded-2xl bg-[#FAF6F0] border border-[#E6D9C9]">
                  <span className="text-[10px] uppercase tracking-wider text-[#8B8178] font-semibold block mb-1">
                    PIN Code
                  </span>
                  <strong className="text-sm text-[#0B0B0B] font-mono">
                    {user?.pinCode || 'Not provided yet'}
                  </strong>
                </div>

                <div className="sm:col-span-2 p-4 rounded-2xl bg-[#FAF6F0] border border-[#E6D9C9]">
                  <span className="text-[10px] uppercase tracking-wider text-[#8B8178] font-semibold flex items-center gap-1 mb-1">
                    <MapPin className="w-3 h-3 text-[#5B0F18]" />
                    Saved Profile Address
                  </span>
                  <p className="text-sm text-[#0B0B0B] font-medium">
                    {user?.address || user?.city || user?.state
                      ? `${[user?.address, user?.city, user?.state].filter(Boolean).join(', ')}${
                          user?.pinCode ? ` — ${user.pinCode}` : ''
                        }`
                      : 'No profile address added yet'}
                  </p>
                </div>
              </div>

              <div className="pt-2 flex flex-col sm:flex-row gap-3">
                <Link
                  href="/account"
                  className="flex-1 py-3 px-4 rounded-xl bg-[#5B0F18] text-[#F8F1E7] font-semibold text-sm hover:bg-[#741522] transition-colors flex items-center justify-center gap-2 shadow-sm"
                >
                  <span>Go to Account Overview</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/account/addresses"
                  className="py-3 px-5 rounded-xl border border-[#D5C7B7] text-[#0B0B0B] font-semibold text-sm hover:border-[#5B0F18] transition-colors flex items-center justify-center gap-2"
                >
                  <MapPin className="w-4 h-4 text-[#5B0F18]" />
                  <span>Manage Delivery Addresses</span>
                </Link>
              </div>
            </div>
          ) : (
            /* New User / Edit Mode Form */
            <form onSubmit={handleSubmit} className="space-y-4 text-xs font-sans">
              {/* Google Verified Email (Read-only) */}
              <div>
                <label className="block font-medium text-[#0B0B0B] mb-1.5">
                  Email Address (Provided by Google)
                </label>
                <input
                  type="email"
                  disabled
                  value={user?.email || ''}
                  className="w-full bg-[#FAF6F0] border border-[#E6D9C9] rounded-xl px-3.5 py-3 text-sm text-[#7A6E64] cursor-not-allowed font-mono"
                />
                <p className="text-[11px] text-[#8B8178] mt-1">
                  Linked to your Google account for order confirmations and invoices.
                </p>
              </div>

              {/* Full Name */}
              <div>
                <label className="block font-medium text-[#0B0B0B] mb-1.5">Full Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Rajesh Sharma"
                  className="w-full bg-white border border-[#E6D9C9] rounded-xl px-3.5 py-3 text-sm text-[#0B0B0B] focus:outline-none focus:border-[#5B0F18]"
                />
              </div>

              {/* Optional Manual Contact & Delivery Fields */}
              <div className="pt-3 border-t border-[#E6D9C9]/70">
                <p className="text-[11px] text-[#8B8178] mb-3">
                  Optional delivery details — Google does not provide your phone number or shipping
                  address. Add them below to prefill checkout automatically.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-medium text-[#0B0B0B] mb-1.5">
                      Mobile Number (Optional)
                    </label>
                    <div className="relative flex items-center">
                      <span className="absolute left-3.5 font-sans font-semibold text-xs text-[#5B0F18] border-r border-[#E6D9C9] pr-2.5">
                        +91
                      </span>
                      <input
                        type="tel"
                        maxLength={10}
                        value={phone}
                        onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                        placeholder="98765 43210"
                        className="w-full bg-white border border-[#E6D9C9] rounded-xl py-3 pl-16 pr-3.5 text-sm text-[#0B0B0B] focus:outline-none focus:border-[#5B0F18]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-medium text-[#0B0B0B] mb-1.5">
                      PIN Code (Optional)
                    </label>
                    <input
                      type="text"
                      maxLength={6}
                      value={pinCode}
                      onChange={(e) => setPinCode(e.target.value.replace(/\D/g, ''))}
                      placeholder="e.g. 395007"
                      className="w-full bg-white border border-[#E6D9C9] rounded-xl px-3.5 py-3 text-sm text-[#0B0B0B] focus:outline-none focus:border-[#5B0F18]"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block font-medium text-[#0B0B0B] mb-1.5">
                      Address (Optional)
                    </label>
                    <input
                      type="text"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="House / Flat No., Building, Street, Locality"
                      className="w-full bg-white border border-[#E6D9C9] rounded-xl px-3.5 py-3 text-sm text-[#0B0B0B] focus:outline-none focus:border-[#5B0F18]"
                    />
                  </div>

                  <div>
                    <label className="block font-medium text-[#0B0B0B] mb-1.5">
                      City (Optional)
                    </label>
                    <input
                      type="text"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="e.g. Surat"
                      className="w-full bg-white border border-[#E6D9C9] rounded-xl px-3.5 py-3 text-sm text-[#0B0B0B] focus:outline-none focus:border-[#5B0F18]"
                    />
                  </div>

                  <div>
                    <label className="block font-medium text-[#0B0B0B] mb-1.5">
                      State (Optional)
                    </label>
                    <input
                      type="text"
                      value={state}
                      onChange={(e) => setState(e.target.value)}
                      placeholder="e.g. Gujarat"
                      className="w-full bg-white border border-[#E6D9C9] rounded-xl px-3.5 py-3 text-sm text-[#0B0B0B] focus:outline-none focus:border-[#5B0F18]"
                    />
                  </div>
                </div>
              </div>

              <div className="mt-6 flex flex-col sm:flex-row gap-3">
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 py-3.5 rounded-xl bg-[#5B0F18] text-[#F8F1E7] font-sans font-semibold text-sm hover:bg-[#741522] transition-colors flex items-center justify-center gap-2 shadow-md disabled:opacity-50 cursor-pointer"
                >
                  {saving ? <RefreshCw className="w-4 h-4 animate-spin" /> : 'Save Profile Changes'}
                </button>
                {user?.phone && (
                  <button
                    type="button"
                    onClick={() => setIsEditing(false)}
                    className="py-3.5 px-6 rounded-xl border border-[#D5C7B7] text-[#8B8178] font-semibold text-sm hover:text-[#0B0B0B] transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>
          )}
        </div>
      </Container>
    </div>
  );
}
