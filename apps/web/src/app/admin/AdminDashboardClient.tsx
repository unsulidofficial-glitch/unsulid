'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  TrendingUp,
  ShoppingBag,
  Clock,
  CheckCircle2,
  XCircle,
  CreditCard,
  Banknote,
  AlertTriangle,
  ArrowRight,
  RefreshCw,
  Globe,
  Smartphone,
  Monitor,
  Users,
} from 'lucide-react';
import { api } from '@/lib/api';

export default function AdminDashboardClient() {
  const [stats, setStats] = useState<any | null>(null);
  const [live, setLive] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);

  const loadStats = () => {
    setLoading(true);
    Promise.allSettled([api.admin.getStats(), api.admin.getLiveAnalytics()])
      .then(([statsRes, liveRes]) => {
        if (statsRes.status === 'fulfilled' && statsRes.value?.stats) {
          setStats(statsRes.value.stats);
        }
        if (liveRes.status === 'fulfilled' && liveRes.value?.live) {
          setLive(liveRes.value.live);
        }
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadStats();
    const liveTimer = setInterval(() => {
      api.admin
        .getLiveAnalytics()
        .then((res) => {
          if (res?.live) setLive(res.live);
        })
        .catch(() => {});
    }, 10000);
    return () => clearInterval(liveTimer);
  }, []);

  if (loading && !stats) {
    return (
      <div className="py-20 text-center text-white/50 text-xs">
        <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-[#C6A15B]" />
        Loading Live Business Intelligence...
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/10">
        <div>
          <span className="text-[10px] uppercase font-mono tracking-[0.25em] text-[#C6A15B] font-bold block mb-1">
            EXECUTIVE DASHBOARD
          </span>
          <h1 className="font-serif text-3xl font-medium text-white">Live Business Overview</h1>
        </div>

        <button
          onClick={loadStats}
          disabled={loading}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-xs text-white border border-white/10 transition-colors self-start sm:self-center"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh Metrics</span>
        </button>
      </div>

      {/* KPI Stat Cards Grid — Vercel Charcoal & Midnight Black Frames with Subtle Burgundy Highlight */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Revenue */}
        <div className="p-5 rounded-lg bg-[#0E1014] bg-gradient-to-br from-[#5B0F18]/20 via-transparent to-transparent border border-white/[0.09] hover:border-white/25 transition-colors">
          <div className="flex items-center justify-between text-[11px] font-mono uppercase tracking-wider text-white/50 mb-2">
            <span>Total Sales Revenue</span>
            <TrendingUp className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="font-serif text-3xl font-bold text-white">
            ₹{stats?.totalSales?.toLocaleString('en-IN') || 0}
          </div>
          <p className="text-[11px] text-emerald-400/90 font-mono mt-1">
            Across {stats?.totalOrders || 0} recorded orders
          </p>
        </div>

        {/* Total Orders */}
        <div className="p-5 rounded-lg bg-[#0E1014] border border-white/[0.09] hover:border-white/25 transition-colors">
          <div className="flex items-center justify-between text-[11px] font-mono uppercase tracking-wider text-white/50 mb-2">
            <span>Total Orders Placed</span>
            <ShoppingBag className="w-4 h-4 text-[#E2B5BD]" />
          </div>
          <div className="font-serif text-3xl font-bold text-white">{stats?.totalOrders || 0}</div>
          <p className="text-[11px] text-white/50 font-mono mt-1">
            {stats?.pendingOrders || 0} requiring fulfillment
          </p>
        </div>

        {/* Fulfillment Pipeline */}
        <div className="p-5 rounded-lg bg-[#0E1014] border border-white/[0.09] hover:border-white/25 transition-colors">
          <div className="flex items-center justify-between text-[11px] font-mono uppercase tracking-wider text-white/50 mb-2">
            <span>Delivered vs Cancelled</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="font-serif text-3xl font-bold text-white">
              {stats?.deliveredOrders || 0}
            </span>
            <span className="text-white/40 font-mono text-sm">/ {stats?.cancelledOrders || 0} canc.</span>
          </div>
          <p className="text-[11px] text-white/45 font-mono mt-1">Surat warehouse dispatches</p>
        </div>

        {/* Payment Methods Split */}
        <div className="p-5 rounded-lg bg-[#0E1014] border border-white/[0.09] hover:border-white/25 transition-colors">
          <div className="flex items-center justify-between text-[11px] font-mono uppercase tracking-wider text-white/50 mb-2">
            <span>Prepaid vs COD</span>
            <CreditCard className="w-4 h-4 text-[#E2B5BD]" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="font-serif text-2xl font-bold text-white">
              {stats?.prepaidOrders || 0} <span className="text-xs text-white/50 font-sans">Prepaid</span>
            </span>
            <span className="text-white/30">•</span>
            <span className="font-serif text-2xl font-bold text-[#E2B5BD]">
              {stats?.codOrders || 0} <span className="text-xs text-white/50 font-sans">COD</span>
            </span>
          </div>
          <p className="text-[11px] text-white/45 font-mono mt-1">Direct from checkout settings</p>
        </div>
      </div>

      {/* Live Storefront Radar (Real-time Visitors & Traffic Sources) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 p-5 sm:p-6 rounded-lg bg-[#0E1014] border border-white/[0.09] flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-white/[0.08]">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <h2 className="font-serif text-xl font-medium text-white">Live Storefront Radar</h2>
              </div>
              <Globe className="w-4 h-4 text-[#E2B5BD]" />
            </div>

            <div className="grid grid-cols-2 gap-3 mb-5">
              <div className="p-3.5 rounded-md bg-[#08090B] border border-white/[0.07]">
                <span className="text-[10px] font-mono uppercase text-white/45 block">Live Now</span>
                <span className="font-serif text-3xl font-bold text-emerald-400">
                  {live?.activeCount ?? 0}
                </span>
              </div>
              <div className="p-3.5 rounded-md bg-[#08090B] border border-white/[0.07]">
                <span className="text-[10px] font-mono uppercase text-white/45 block">Today Visits</span>
                <span className="font-serif text-3xl font-bold text-white">
                  {live?.todayVisits ?? 0}
                </span>
              </div>
              <div className="p-3.5 rounded-md bg-[#08090B] border border-white/[0.07]">
                <span className="text-[10px] font-mono uppercase text-white/45 block">Active Carts</span>
                <span className="font-serif text-xl font-bold text-[#E2B5BD]">
                  {live?.activeInCart ?? 0}
                </span>
              </div>
              <div className="p-3.5 rounded-md bg-[#08090B] border border-white/[0.07]">
                <span className="text-[10px] font-mono uppercase text-white/45 block">In Checkout</span>
                <span className="font-serif text-xl font-bold text-white">
                  {live?.activeInCheckout ?? 0}
                </span>
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-white/[0.08]">
            <span className="text-[10px] font-mono uppercase tracking-wider text-white/45 block mb-2">
              Traffic Sources Today
            </span>
            {live?.sourceBreakdown?.length ? (
              <div className="flex flex-wrap gap-2">
                {live.sourceBreakdown.map((src: any) => (
                  <span
                    key={src.source}
                    className="px-2.5 py-1 rounded-md bg-[#16181E] border border-white/10 text-[11px] font-sans text-white/85"
                  >
                    {src.source}: <strong className="text-[#E2B5BD]">{src.count}</strong>
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-xs text-white/40 font-sans">Waiting for storefront visits...</p>
            )}
          </div>
        </div>

        <div className="lg:col-span-7 p-5 sm:p-6 rounded-lg bg-[#0E1014] border border-white/[0.09]">
          <div className="flex items-center justify-between pb-3 mb-4 border-b border-white/[0.08]">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-[#E2B5BD]" />
              <h2 className="font-serif text-xl font-medium text-white">Active Visitor Activity</h2>
            </div>
            <span className="text-[10px] font-mono uppercase text-white/40">Auto-updates 10s</span>
          </div>

          {!live?.activeVisitors?.length ? (
            <div className="py-10 text-center text-xs text-white/40 font-sans">
              No active storefront visitors in the last 2 minutes. Open <code className="text-white/70">/</code> on another tab to test!
            </div>
          ) : (
            <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
              {live.activeVisitors.map((v: any) => (
                <div
                  key={v.sessionId}
                  className="p-3 rounded-md bg-[#08090B] border border-white/[0.07] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    {v.deviceType === 'Mobile' ? (
                      <Smartphone className="w-4 h-4 text-[#E2B5BD] shrink-0" />
                    ) : (
                      <Monitor className="w-4 h-4 text-white/60 shrink-0" />
                    )}
                    <div className="min-w-0">
                      <span className="text-white font-medium block truncate">
                        Viewing <code className="text-[#E2B5BD]">{v.page}</code>
                      </span>
                      <span className="text-[11px] text-white/45">
                        From <strong className="text-white/80">{v.source}</strong> • {v.locationHint} • {v.deviceType}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                    {v.cartCount > 0 && (
                      <span className="px-2 py-0.5 rounded bg-[#5B0F18] text-white text-[10px] font-mono font-semibold">
                        Cart: {v.cartCount} (₹{v.cartTotal})
                      </span>
                    )}
                    <span className="text-[10px] font-mono text-emerald-400">
                      {v.lastSeenSecondsAgo <= 5 ? 'Live now' : `${v.lastSeenSecondsAgo}s ago`}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Bestseller Perfumes & Inventory Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Bestseller Fragrances */}
        <div className="lg:col-span-7 p-6 rounded-lg bg-[#0E1014] border border-white/[0.09]">
          <h2 className="font-serif text-xl font-medium text-white mb-4 pb-3 border-b border-white/[0.08]">
            Launch Performance by Fragrance
          </h2>

          <div className="space-y-3">
            {stats?.bestSellers?.map((bs: any, idx: number) => (
              <div
                key={idx}
                className="p-4 rounded-md bg-[#08090B] border border-white/[0.07] flex items-center justify-between"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <strong className="font-serif text-base text-white">{bs.name}</strong>
                    <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-[#5B0F18]/60 border border-[#8D1B2B]/40 text-white">
                      50ml Flacon
                    </span>
                  </div>
                  <span className="text-xs font-mono text-white/45 mt-1 block">
                    {bs.unitsSold} units ordered • ₹{bs.revenue.toLocaleString('en-IN')} revenue
                  </span>
                </div>
                <Link
                  href="/admin/products"
                  className="text-xs font-mono text-white/80 hover:text-white underline underline-offset-4"
                >
                  Edit Pricing →
                </Link>
              </div>
            ))}
          </div>
        </div>

        {/* Low Stock Alerts */}
        <div className="lg:col-span-5 p-6 rounded-lg bg-[#0E1014] border border-white/[0.09]">
          <h2 className="font-serif text-xl font-medium text-white mb-4 pb-3 border-b border-white/[0.08] flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-[#E2B5BD]" />
            Inventory Reserve Status
          </h2>

          <div className="space-y-3">
            {stats?.lowStockProducts?.length === 0 ? (
              <p className="text-xs text-white/55 font-sans py-4 text-center">
                All launch batches have healthy reserve stock in Surat climate vault.
              </p>
            ) : (
              stats?.lowStockProducts?.map((p: any) => (
                <div
                  key={p.id}
                  className="p-3.5 rounded-md bg-[#2A080E]/50 border border-[#8D1B2B]/40 flex items-center justify-between text-xs"
                >
                  <strong className="text-white">{p.name}</strong>
                  <span className="font-mono text-[#F39CA8] font-bold">{p.stock} units left</span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Recent Orders Table */}
      <div className="p-6 rounded-lg bg-[#0E1014] border border-white/[0.09]">
        <div className="flex items-center justify-between mb-4 pb-3 border-b border-white/[0.08]">
          <h2 className="font-serif text-xl font-medium text-white">Recent Orders</h2>
          <Link href="/admin/orders" className="text-xs font-mono text-white/75 hover:text-white">
            View All Orders →
          </Link>
        </div>

        {stats?.recentOrders?.length === 0 ? (
          <p className="text-xs text-white/50 font-sans py-8 text-center">
            No customer orders placed yet.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-sans">
              <thead className="text-white/40 uppercase tracking-wider text-[10px] border-b border-white/[0.08]">
                <tr>
                  <th className="pb-3">Order Number</th>
                  <th className="pb-3">Customer</th>
                  <th className="pb-3">Status</th>
                  <th className="pb-3">Payment</th>
                  <th className="pb-3 text-right">Total</th>
                  <th className="pb-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {stats?.recentOrders?.map((ord: any) => (
                  <tr key={ord.id} className="hover:bg-white/[0.03] transition-colors">
                    <td className="py-3 font-mono font-bold text-white">#{String(ord.orderNumber).replace(/^#/, '')}</td>
                    <td className="py-3">
                      <span className="text-white block">{ord.customerName}</span>
                      <span className="text-white/45 text-[11px] font-mono">{ord.customerPhone}</span>
                    </td>
                    <td className="py-3">
                      <span className="px-2 py-0.5 rounded text-[10px] font-mono font-semibold uppercase bg-[#5B0F18]/70 border border-[#8D1B2B]/40 text-white">
                        {ord.orderStatus}
                      </span>
                    </td>
                    <td className="py-3 text-[11px] font-mono text-white/65">
                      {ord.paymentMethod} • {ord.paymentStatus}
                    </td>
                    <td className="py-3 text-right font-serif font-bold text-white text-sm">
                      ₹{ord.grandTotal.toLocaleString('en-IN')}
                    </td>
                    <td className="py-3 text-right">
                      <Link
                        href="/admin/orders"
                        className="text-white/80 hover:text-white underline underline-offset-4 text-xs"
                      >
                        Manage →
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

