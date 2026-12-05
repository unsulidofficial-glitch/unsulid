'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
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
  UserCheck,
} from 'lucide-react';
import { api } from '@/lib/api';
import AdminOrderNotifier from '@/components/admin/AdminOrderNotifier';

export default function AdminLayoutClient({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [admin, setAdmin] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isAndroidApk, setIsAndroidApk] = useState(false);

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

    if (typeof window !== 'undefined' && !localStorage.getItem('unsulid_admin_token')) {
      try {
        const apkToken = (window as any).AndroidBridge?.getSavedAdminToken?.();
        if (apkToken && typeof apkToken === 'string' && apkToken.trim()) {
          localStorage.setItem('unsulid_admin_token', apkToken.trim());
          document.cookie = `unsulid_admin_token=${apkToken.trim()}; path=/; max-age=31536000; SameSite=Lax`;
        }
      } catch {}
    }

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
          if (typeof window !== 'undefined') {
            try {
              const bridge = (window as any).AndroidBridge;
              if (bridge?.getDeviceInfo) {
                const info = JSON.parse(bridge.getDeviceInfo());
                api.admin
                  .registerDevice({
                    deviceId: info?.deviceId,
                    deviceName: info?.deviceName,
                    platform: info?.platform || 'Android APK',
                    appVersion: info?.appVersion,
                  })
                  .catch(() => {});
              } else {
                api.admin
                  .registerDevice({
                    deviceId: 'web-' + (navigator.userAgent || '').slice(0, 32),
                    deviceName: 'Web Browser Session',
                    platform: 'Web Browser',
                  })
                  .catch(() => {});
              }
            } catch {}
          }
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
    { label: 'Account', href: '/admin/account', icon: UserCheck },
    { label: 'Store Settings', href: '/admin/settings', icon: Settings },
    { label: 'Audit Trail', href: '/admin/audit-logs', icon: FileText },
  ];

  return (
    <div className="min-h-screen bg-black text-white flex flex-col lg:flex-row font-sans">
      {!isAndroidApk && (
        <header className="lg:hidden h-14 bg-black border-b border-white/25 px-4 flex items-center justify-between sticky top-0 z-40">
          <div className="flex items-center gap-2.5">
            <button
              data-admin-menu-btn="true"
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="p-1.5 rounded border border-white/30 bg-black text-white hover:border-[#f20b18] transition-colors"
            >
              {isSidebarOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
            <span className="font-serif text-base font-semibold text-white tracking-[0.18em]">
              UNSULID® ADMIN
            </span>
          </div>
          <span className="px-2.5 py-0.5 rounded text-[9px] font-mono font-bold bg-[#f20b18] text-white">
            {admin?.role || 'SUPER_ADMIN'}
          </span>
        </header>
      )}

      {isSidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/80 backdrop-blur-xs lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed lg:sticky top-0 left-0 bottom-0 z-40 w-64 bg-black border-r border-white/25 flex flex-col justify-between transition-transform duration-300 lg:translate-x-0 ${
          isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div>
          <div className="p-6 border-b border-white/25">
            <Link href="/admin" className="block">
              <span className="text-[10px] uppercase font-mono tracking-[0.25em] text-[#f20b18] font-bold block mb-1">
                EXECUTIVE CONTROL
              </span>
              <h2 className="font-serif text-2xl font-bold tracking-wider text-white">
                UNSULID<span className="text-xs text-[#f20b18]">®</span>
              </h2>
            </Link>
          </div>

          <nav className="p-3 space-y-1.5">
            {navItems.map((item) => {
              const isActive =
                item.href === '/admin' ? pathname === '/admin' : pathname.startsWith(item.href);
              const Icon = item.icon;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setIsSidebarOpen(false)}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-md text-xs font-sans font-medium transition-all ${
                    isActive
                      ? 'bg-[#f20b18] text-white border border-[#f20b18] font-semibold'
                      : 'text-white/80 hover:bg-white/5 hover:text-white border border-white/15 hover:border-white/35'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-white/25 space-y-3">
          <div className="px-3 py-2.5 rounded-md bg-black border border-white/25">
            <span className="text-[10px] font-mono text-white/50 block">Logged in as</span>
            <strong className="text-xs text-white block truncate">{admin?.email}</strong>
            <span className="inline-block mt-1.5 px-2 py-0.5 rounded text-[9px] font-mono font-bold bg-[#f20b18] text-white uppercase">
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

      <main className="flex-1 p-4 sm:p-8 lg:p-10 max-w-7xl w-full mx-auto overflow-x-hidden">
        <AdminOrderNotifier />
        {children}
      </main>
    </div>
  );
}

