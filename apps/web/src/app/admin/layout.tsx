'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  Package,
  Tag,
  ShoppingBag,
  Users,
  Settings,
  ShieldCheck,
  LogOut,
  ExternalLink,
  Menu,
  X,
  FileText,
  Bell,
} from 'lucide-react';
import { api } from '@/lib/api';
import AdminOrderNotifier from '@/components/admin/AdminOrderNotifier';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [admin, setAdmin] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isAndroidApk, setIsAndroidApk] = useState(false);

  // Skip layout shell on /admin/login page
  const isLoginPage = pathname === '/admin/login';

  useEffect(() => {
    if (typeof window === 'undefined') return;
    setIsAndroidApk(Boolean((window as any).AndroidBridge));
    (window as any).__unsulidToggleMenu = () => {
      setIsSidebarOpen((prev) => !prev);
    };
    return () => {
      delete (window as any).__unsulidToggleMenu;
    };
  }, []);

  useEffect(() => {
    if (isLoginPage) {
      setLoading(false);
      return;
    }

    // Client-side quick check: if no admin token exists in localStorage or cookies, immediately redirect
    const hasLocalToken =
      typeof window !== 'undefined' &&
      (Boolean(localStorage.getItem('unsulid_admin_token')) ||
        document.cookie.includes('unsulid_admin_token='));

    if (!hasLocalToken) {
      window.location.replace('/admin/login');
      return;
    }

    api.admin
      .me()
      .then((res) => {
        if (res?.admin) {
          setAdmin(res.admin);
          setLoading(false);
        } else {
          throw new Error('Unauthorized');
        }
      })
      .catch(() => {
        if (typeof window !== 'undefined') {
          localStorage.removeItem('unsulid_admin_token');
          document.cookie = 'unsulid_admin_token=; path=/; max-age=0; SameSite=Lax';
          window.location.replace('/admin/login');
        }
      });
  }, [pathname, isLoginPage]);

  if (isLoginPage) {
    return <>{children}</>;
  }

  // Strict Protection Gate: If loading or not authenticated, NEVER render children or admin dashboard shell
  if (loading || !admin) {
    return (
      <div className="min-h-screen bg-[#0B0B0B] text-white flex flex-col items-center justify-center p-6 font-sans">
        <div className="w-14 h-14 rounded-2xl bg-[#5B0F18] text-[#C6A15B] flex items-center justify-center mb-4 border border-[#C6A15B]/30 shadow-2xl animate-pulse">
          <ShieldCheck className="w-7 h-7 stroke-[1.5]" />
        </div>
        <span className="text-[10px] uppercase font-mono tracking-[0.3em] text-[#C6A15B] font-bold mb-1">
          SECURITY GATEWAY
        </span>
        <h2 className="font-serif text-2xl text-white font-medium mb-1">Authenticating Admin Portal...</h2>
        <p className="text-xs text-white/50 font-sans">Authorized personnel only</p>
      </div>
    );
  }

  const handleLogout = async () => {
    try {
      await api.admin.logout();
    } finally {
      if (typeof window !== 'undefined') {
        localStorage.removeItem('unsulid_admin_token');
        document.cookie = 'unsulid_admin_token=; path=/; max-age=0; SameSite=Lax';
        window.location.replace('/admin/login');
      }
    }
  };

  const navItems = [
    { label: 'Overview', href: '/admin', icon: LayoutDashboard },
    { label: 'Products & Prices', href: '/admin/products', icon: Package },
    { label: 'Offers & Coupons', href: '/admin/coupons', icon: Tag },
    { label: 'Order Management', href: '/admin/orders', icon: ShoppingBag },
    { label: 'Customers', href: '/admin/customers', icon: Users },
    { label: 'Notifications', href: '/admin/notifications', icon: Bell },
    { label: 'Store Settings', href: '/admin/settings', icon: Settings },
    { label: 'Audit Trail', href: '/admin/audit-logs', icon: FileText },
  ];

  return (
    <div className="min-h-screen bg-[#08090B] text-white flex flex-col lg:flex-row font-sans">
      {/* Mobile Top Header (Hidden inside Android APK because native top bar hosts ☰ 3-line menu directly) */}
      {!isAndroidApk && (
        <header className="lg:hidden h-14 bg-[#0C0D10] border-b border-white/[0.08] px-4 flex items-center justify-between sticky top-0 z-40">
          <div className="flex items-center gap-2.5">
            <button
              data-admin-menu-btn="true"
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="p-1.5 rounded-md border border-white/10 bg-[#121318] text-white hover:border-[#7A1624] transition-colors"
            >
              {isSidebarOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
            <span className="font-serif text-base font-semibold text-white tracking-[0.18em]">
              UNSULID® ADMIN
            </span>
          </div>
          <span className="px-2.5 py-0.5 rounded-md text-[9px] font-mono font-semibold bg-gradient-to-r from-[#5B0F18] to-[#2C080E] border border-[#8D1B2B]/40 text-white">
            {admin?.role || 'SUPER_ADMIN'}
          </span>
        </header>
      )}

      {/* Mobile Sidebar Backdrop */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/75 backdrop-blur-xs lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Sidebar Navigation — Vercel Midnight Black + Charcoal Gray + Subtle Burgundy Accent */}
      <aside
        className={`fixed lg:sticky top-0 left-0 bottom-0 z-40 w-64 bg-[#0B0C0F] border-r border-white/[0.08] flex flex-col justify-between transition-transform duration-300 lg:translate-x-0 ${
          isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div>
          {/* Brand Logo Header */}
          <div className="p-6 border-b border-white/[0.08] bg-gradient-to-br from-[#5B0F18]/15 via-transparent to-transparent">
            <Link href="/admin" className="block">
              <span className="text-[10px] uppercase font-mono tracking-[0.25em] text-[#E2B5BD] font-semibold block mb-1">
                EXECUTIVE CONTROL
              </span>
              <h2 className="font-serif text-2xl font-semibold tracking-wider text-white">
                UNSULID<span className="text-xs text-[#A62436]">®</span>
              </h2>
            </Link>
          </div>

          {/* Navigation Links */}
          <nav className="p-3 space-y-1">
            {navItems.map((item) => {
              const isActive =
                item.href === '/admin' ? pathname === '/admin' : pathname.startsWith(item.href);
              const Icon = item.icon;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setIsSidebarOpen(false)}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-sans font-medium transition-all ${
                    isActive
                      ? 'bg-gradient-to-r from-[#5B0F18]/80 via-[#28090E]/90 to-[#14151A] text-white border border-[#8D1B2B]/50 font-semibold'
                      : 'text-white/65 hover:bg-white/[0.04] hover:text-white border border-transparent'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Footer */}
        <div className="p-4 border-t border-white/[0.08] space-y-3">
          <div className="px-3 py-2.5 rounded-lg bg-[#121317] border border-white/[0.07]">
            <span className="text-[10px] font-mono text-white/45 block">Logged in as</span>
            <strong className="text-xs text-white block truncate">{admin?.email}</strong>
            <span className="inline-block mt-1.5 px-2 py-0.5 rounded text-[9px] font-mono font-semibold bg-[#5B0F18]/60 border border-[#8D1B2B]/40 text-white uppercase">
              {admin?.role}
            </span>
          </div>

          <div className="flex items-center justify-between pt-1">
            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-1.5 text-xs text-white/60 hover:text-white transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Storefront</span>
            </Link>

            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-1 text-xs text-red-400 hover:text-red-300 transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 p-4 sm:p-8 lg:p-10 max-w-7xl w-full mx-auto overflow-x-hidden">
        <AdminOrderNotifier />
        {children}
      </main>
    </div>
  );
}

