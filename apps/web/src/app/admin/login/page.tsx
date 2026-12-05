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
    <div className="min-h-screen bg-black text-white flex items-center justify-center p-4">
      <Container className="max-w-md mx-auto">
        <div className="bg-black rounded-lg border border-white/25 p-7 sm:p-9">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="w-12 h-12 rounded-md bg-[#f20b18] text-white flex items-center justify-center mx-auto mb-4 border border-white/25">
              <ShieldCheck className="w-6 h-6 stroke-[1.75]" />
            </div>
            <span className="text-[10px] uppercase font-mono tracking-[0.28em] text-[#f20b18] font-bold block mb-1">
              CONTROL CENTER
            </span>
            <h1 className="font-serif text-3xl font-semibold text-white tracking-tight">UNSULID® Admin</h1>
            <p className="text-xs text-white/60 font-sans mt-1">
              Authorized personnel and business operations
            </p>
          </div>

          {error && (
            <div className="mb-6 p-3 rounded-md bg-black border border-[#f20b18] text-white text-xs font-sans flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-[#f20b18]" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleLogin} autoComplete="off" className="space-y-4 text-xs font-sans">
            <div>
              <label className="block text-white font-medium mb-1.5">
                Administrator Email
              </label>
              <div className="relative flex items-center">
                <Mail className="w-4 h-4 text-white/50 absolute left-3.5" />
                <input
                  type="email"
                  name="admin_portal_id"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter administrator email"
                  autoComplete="off"
                  className="w-full bg-black border border-white/25 rounded-md py-2.5 pl-10 pr-4 text-sm text-white placeholder:text-white/35 focus:outline-none focus:border-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-white font-medium mb-1.5">
                Password
              </label>
              <div className="relative flex items-center">
                <Lock className="w-4 h-4 text-white/50 absolute left-3.5" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="admin_portal_secret"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter administrator password"
                  autoComplete="new-password"
                  className="w-full bg-black border border-white/25 rounded-md py-2.5 pl-10 pr-11 text-sm text-white placeholder:text-white/35 focus:outline-none focus:border-white"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 text-white/60 hover:text-white transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-md bg-white text-black font-sans font-bold text-sm hover:bg-neutral-200 transition-colors flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer border border-white"
              >
                {loading ? (
                  <RefreshCw className="w-4 h-4 animate-spin text-[#f20b18]" />
                ) : (
                  <>
                    <span>Authenticate</span>
                    <ArrowRight className="w-4 h-4 text-[#f20b18]" />
                  </>
                )}
              </button>
            </div>
          </form>

          <div className="mt-6 pt-5 border-t border-white/20 text-center text-[10px] text-white/50 font-mono tracking-wider uppercase">
            Encrypted Administrative Session • UNSULID®
          </div>
        </div>
      </Container>
    </div>
  );
}

