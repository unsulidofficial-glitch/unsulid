'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ShieldCheck, Lock, Mail, ArrowRight, RefreshCw, AlertCircle, Eye, EyeOff } from 'lucide-react';
import Container from '@/components/ui/Container';
import { api } from '@/lib/api';

export default function AdminLoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  // Warm up backend API (especially helpful for Render free-tier cold starts)
  useEffect(() => {
    fetch('/api').catch(() => {});
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      let res;
      try {
        res = await api.admin.login({ email: email.trim(), password });
      } catch (firstErr: any) {
        // Retry once automatically if backend is waking up from cold start (500/502/504)
        const msg = String(firstErr?.message || '');
        if (msg.includes('Request failed') || msg.includes('Failed to fetch') || msg.includes('Internal')) {
          setError('Waking up live backend server... retrying automatically');
          await new Promise((r) => setTimeout(r, 4000));
          res = await api.admin.login({ email: email.trim(), password });
          setError(null);
        } else {
          throw firstErr;
        }
      }

      if (res?.success) {
        let target = '/admin';
        if (typeof window !== 'undefined') {
          const urlParams = new URLSearchParams(window.location.search);
          const redirect = urlParams.get('redirect');
          if (redirect && redirect.startsWith('/admin')) {
            target = redirect;
          }
          window.location.href = target;
        } else {
          router.push(target);
        }
      }
    } catch (err: any) {
      setError(err.message || 'Invalid administrative credentials');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#08090B] text-white flex items-center justify-center p-4">
      <Container className="max-w-md mx-auto">
        <div className="bg-[#0E1014] rounded-xl border border-white/[0.1] border-t-2 border-t-[#7A1624] p-7 sm:p-9 shadow-2xl bg-gradient-to-b from-[#5B0F18]/15 via-[#0E1014] to-[#08090B]">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-[#5B0F18] to-[#1A0509] text-white flex items-center justify-center mx-auto mb-4 border border-white/15">
              <ShieldCheck className="w-6 h-6 stroke-[1.5]" />
            </div>
            <span className="text-[10px] uppercase font-mono tracking-[0.28em] text-white/55 font-semibold block mb-1">
              CONTROL CENTER
            </span>
            <h1 className="font-serif text-3xl font-medium text-white tracking-tight">UNSULID® Admin</h1>
            <p className="text-xs text-white/45 font-sans mt-1">
              Authorized personnel and business operations
            </p>
          </div>

          {error && (
            <div className="mb-6 p-3 rounded-lg bg-[#3A0911]/80 border border-[#8D1B2B]/60 text-white text-xs font-sans flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-[#F39CA8]" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4 text-xs font-sans">
            <div>
              <label className="block text-white/75 font-medium mb-1.5">
                Administrator Email
              </label>
              <div className="relative flex items-center">
                <Mail className="w-4 h-4 text-white/35 absolute left-3.5" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="unsulid@gmail.com"
                  className="w-full bg-[#08090B] border border-white/[0.12] rounded-lg py-2.5 pl-10 pr-4 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-white/40"
                />
              </div>
            </div>

            <div>
              <label className="block text-white/75 font-medium mb-1.5">
                Password
              </label>
              <div className="relative flex items-center">
                <Lock className="w-4 h-4 text-white/35 absolute left-3.5" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter administrator password"
                  autoComplete="current-password"
                  className="w-full bg-[#08090B] border border-white/[0.12] rounded-lg py-2.5 pl-10 pr-11 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-white/40"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 text-white/45 hover:text-white transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-lg bg-white text-[#08090B] font-sans font-semibold text-sm hover:bg-neutral-200 transition-colors flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
              >
                {loading ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    <span>Authenticate</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          </form>

          <div className="mt-6 pt-5 border-t border-white/[0.08] text-center text-[10px] text-white/35 font-mono tracking-wider uppercase">
            Encrypted Administrative Session • UNSULID®
          </div>
        </div>
      </Container>
    </div>
  );
}

