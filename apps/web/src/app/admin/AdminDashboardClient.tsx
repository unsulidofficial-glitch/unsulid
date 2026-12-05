'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  TrendingUp,
  ShoppingBag,
  CheckCircle2,
  CreditCard,
  AlertTriangle,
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
      <div className="py-20 text-center text-white/60 text-xs">
        <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-[#f20b18]" />
        Loading Live Business Intelligence...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/25">
        <div>
          <span className="text-[10px] uppercase font-mono tracking-[0.25em] text-[#f20b18] font-bold block mb-1">
            EXECUTIVE DASHBOARD
          </span>
          <h1 className="font-serif text-3xl font-semibold text-white">Live Business Overview</h1>
        </div>

        <button
          onClick={loadStats}
          disabled={loading}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-black hover:bg-white/10 text-xs text-white border border-white/30 transition-colors self-start sm:self-center cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-[#f20b18]' : ''}`} />
          <span>Refresh Metrics</span>
        </button>
      </div>

      {/* KPI Stat Cards Grid — Pure Vercel Black + Crisp White Borders + 20% Vibrant Red #f20b18 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-md bg-black border border-white/25 hover:border-emerald-500/60 transition-colors">
          <div className="flex items-center justify-between text-[11px] font-mono uppercase tracking-wider text-emerald-400 font-semibold mb-2">
            <span>Total Sales Revenue</span>
            <TrendingUp className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="font-serif text-3xl font-bold text-emerald-400">
            ₹{stats?.totalSales?.toLocaleString('en-IN') || 0}
          </div>
          <p className="text-[11px] text-emerald-400/75 font-mono mt-1">
            Net active sales across {stats?.totalOrders || 0} non-cancelled orders
          </p>
        </div>

        <div className="p-5 rounded-md bg-black border border-white/25 hover:border-white/60 transition-colors">
          <div className="flex items-center justify-between text-[11px] font-mono uppercase tracking-wider text-white/60 mb-2">
            <span>Total Orders Placed</span>
            <ShoppingBag className="w-4 h-4 text-[#f20b18]" />
          </div>
          <div className="font-serif text-3xl font-bold text-white">{stats?.totalOrders || 0}</div>
          <p className="text-[11px] text-[#f20b18] font-mono mt-1 font-semibold">
            {stats?.pendingOrders || 0} requiring fulfillment
          </p>
        </div>

        <div className="p-5 rounded-md bg-black border border-white/25 hover:border-white/60 transition-colors">
          <div className="flex items-center justify-between text-[11px] font-mono uppercase tracking-wider text-white/60 mb-2">
            <span>Delivered vs Cancelled</span>
            <CheckCircle2 className="w-4 h-4 text-white" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="font-serif text-3xl font-bold text-white">
              {stats?.deliveredOrders || 0}
            </span>
            <span className="text-[#f20b18] font-mono text-sm">/ {stats?.cancelledOrders || 0} canc.</span>
          </div>
          <p className="text-[11px] text-white/55 font-mono mt-1">Surat warehouse dispatches</p>
        </div>

        <div className="p-5 rounded-md bg-black border border-white/25 hover:border-white/60 transition-colors">
          <div className="flex items-center justify-between text-[11px] font-mono uppercase tracking-wider text-white/60 mb-2">
            <span>Prepaid vs COD</span>
            <CreditCard className="w-4 h-4 text-white" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="font-serif text-2xl font-bold text-white">
              {stats?.prepaidOrders || 0} <span className="text-xs text-white/60 font-sans">Prepaid</span>
            </span>
            <span className="text-white/40">•</span>
            <span className="font-serif text-2xl font-bold text-[#f20b18]">
              {stats?.codOrders || 0} <span className="text-xs text-white/60 font-sans">COD</span>
            </span>
          </div>
          <p className="text-[11px] text-white/55 font-mono mt-1">Direct from checkout settings</p>
        </div>
      </div>

      {/* Live Storefront Radar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 p-5 sm:p-6 rounded-md bg-black border border-white/25 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-white/20">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#f20b18] animate-pulse" />
                <h2 className="font-serif text-xl font-semibold text-white">Live Storefront Radar</h2>
              </div>
              <Globe className="w-4 h-4 text-white" />
            </div>

            <div className="grid grid-cols-2 gap-3 mb-5">
              <div className="p-3.5 rounded-md bg-black border border-white/25">
                <span className="text-[10px] font-mono uppercase text-white/60 block">Live Now</span>
                <span className="font-serif text-3xl font-bold text-[#f20b18]">
                  {live?.activeCount ?? 0}
                </span>
              </div>
              <div className="p-3.5 rounded-md bg-black border border-white/25">
                <span className="text-[10px] font-mono uppercase text-white/60 block">Today Visits</span>
                <span className="font-serif text-3xl font-bold text-white">
                  {live?.todayVisits ?? 0}
                </span>
              </div>
              <div className="p-3.5 rounded-md bg-black border border-white/25">
                <span className="text-[10px] font-mono uppercase text-white/60 block">Active Carts</span>
                <span className="font-serif text-xl font-bold text-white">
                  {live?.activeInCart ?? 0}
                </span>
              </div>
              <div className="p-3.5 rounded-md bg-black border border-white/25">
                <span className="text-[10px] font-mono uppercase text-white/60 block">In Checkout</span>
                <span className="font-serif text-xl font-bold text-[#f20b18]">
                  {live?.activeInCheckout ?? 0}
                </span>
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-white/20">
            <span className="text-[10px] font-mono uppercase tracking-wider text-white/55 block mb-2">
              Traffic Sources Today
            </span>
            {live?.sourceBreakdown?.length ? (
              <div className="flex flex-wrap gap-2">
                {live.sourceBreakdown.map((src: any) => (
                  <span
                    key={src.source}
                    className="px-2.5 py-1 rounded bg-black border border-white/25 text-[11px] font-sans text-white"
                  >
                    {src.source}: <strong className="text-[#f20b18]">{src.count}</strong>
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-xs text-white/50 font-sans">Waiting for storefront visits...</p>
            )}
          </div>
        </div>

        <div className="lg:col-span-7 p-5 sm:p-6 rounded-md bg-black border border-white/25">
          <div className="flex items-center justify-between pb-3 mb-4 border-b border-white/20">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-[#f20b18]" />
              <h2 className="font-serif text-xl font-semibold text-white">Active Visitor Activity</h2>
            </div>
            <span className="text-[10px] font-mono uppercase text-white/50">Auto-updates 10s</span>
          </div>

          {!live?.activeVisitors?.length ? (
            <div className="py-10 text-center text-xs text-white/50 font-sans">
              No active storefront visitors in the last 2 minutes. Open <code className="text-white">/</code> on another tab to test!
            </div>
          ) : (
            <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
              {live.activeVisitors.map((v: any) => (
                <div
                  key={v.sessionId}
                  className="p-3 rounded-md bg-black border border-white/20 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    {v.deviceType === 'Mobile' ? (
                      <Smartphone className="w-4 h-4 text-[#f20b18] shrink-0" />
                    ) : (
                      <Monitor className="w-4 h-4 text-white shrink-0" />
                    )}
                    <div className="min-w-0">
                      <span className="text-white font-medium block truncate">
                        Viewing <code className="text-[#f20b18]">{v.page}</code>
                      </span>
                      <span className="text-[11px] text-white/55">
                        From <strong className="text-white">{v.source}</strong> • {v.locationHint} • {v.deviceType}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                    {v.cartCount > 0 && (
                      <span className="px-2 py-0.5 rounded bg-[#f20b18] text-white text-[10px] font-mono font-bold">
                        Cart: {v.cartCount} (₹{v.cartTotal})
                      </span>
                    )}
                    <span className="text-[10px] font-mono text-white/75">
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
        <div className="lg:col-span-7 p-6 rounded-md bg-black border border-white/25">
          <h2 className="font-serif text-xl font-semibold text-white mb-4 pb-3 border-b border-white/20">
            Launch Performance by Fragrance
          </h2>

          <div className="space-y-3">
            {stats?.bestSellers?.map((bs: any, idx: number) => (
              <div
                key={idx}
                className="p-4 rounded-md bg-black border border-white/20 flex items-center justify-between gap-2"
              >
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <strong className="font-serif text-base text-white">{bs.name}</strong>
                    <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-[#f20b18] text-white font-bold">
                      50ml Flacon
                    </span>
                  </div>
                  <span className="text-xs font-mono text-white/70 mt-1 block">
                    {bs.unitsSold} units ordered •{' '}
                    <span className="text-emerald-400 font-bold">
                      ₹{bs.revenue.toLocaleString('en-IN')} sales
                    </span>
                  </span>
                </div>
                <Link
                  href="/admin/products"
                  className="text-xs font-mono text-white hover:text-[#f20b18] underline underline-offset-4 shrink-0"
                >
                  Edit Pricing →
                </Link>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 p-6 rounded-md bg-black border border-white/25">
          <h2 className="font-serif text-xl font-semibold text-white mb-4 pb-3 border-b border-white/20 flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-[#f20b18]" />
            Inventory Reserve Status
          </h2>

          <div className="space-y-3">
            {stats?.lowStockProducts?.length === 0 ? (
              <p className="text-xs text-white/60 font-sans py-4 text-center">
                All launch batches have healthy reserve stock in Surat climate vault.
              </p>
            ) : (
              stats?.lowStockProducts?.map((p: any) => (
                <div
                  key={p.id}
                  className="p-3.5 rounded-md bg-black border border-[#f20b18] flex items-center justify-between text-xs"
                >
                  <div>
                    <strong className="text-white block">{p.name}</strong>
                    {typeof p.remainingPercent === 'number' && (
                      <span className="text-[10px] font-mono text-white/60">
                        {p.remainingPercent}% stock left ({p.stock}/{p.initialStock || 100})
                      </span>
                    )}
                  </div>
                  <span className="font-mono text-[#f20b18] font-bold">{p.stock} units left</span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Recent Orders — Zero-Scroll Mobile Compact Rows + Crisp Desktop Vercel Table */}
      <div className="p-4 sm:p-6 rounded-md bg-black border border-white/25">
        <div className="flex items-center justify-between mb-4 pb-3 border-b border-white/20">
          <h2 className="font-serif text-xl font-semibold text-white">Recent Orders</h2>
          <Link href="/admin/orders" className="text-xs font-mono text-white hover:text-[#f20b18] whitespace-nowrap">
            View All Orders →
          </Link>
        </div>

        {stats?.recentOrders?.length === 0 ? (
          <p className="text-xs text-white/55 font-sans py-8 text-center">
            No customer orders placed yet.
          </p>
        ) : (
          <>
            <div className="md:hidden divide-y divide-white/20">
              {stats?.recentOrders?.map((ord: any) => (
                <div key={ord.id} className="py-3 flex flex-col gap-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span className="font-mono font-bold text-[11px] text-white whitespace-nowrap">
                        #{String(ord.orderNumber).replace(/^#/, '')}
                      </span>
                      <span className="px-1.5 py-0.5 rounded text-[8.5px] font-mono font-bold uppercase bg-[#f20b18] text-white whitespace-nowrap truncate max-w-[110px]">
                        {ord.orderStatus}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="font-mono font-bold text-xs text-white whitespace-nowrap">
                        ₹{ord.grandTotal.toLocaleString('en-IN')}
                      </span>
                      <Link
                        href="/admin/orders"
                        className="px-2 py-1 rounded border border-white/30 text-[10px] font-mono font-semibold text-white hover:border-[#f20b18] whitespace-nowrap"
                      >
                        Manage →
                      </Link>
                    </div>
                  </div>
                  <div className="text-[10px] text-white/65 font-mono truncate">
                    {ord.customerName} • {ord.customerPhone} • {ord.paymentMethod} • {ord.paymentStatus}
                  </div>
                </div>
              ))}
            </div>

            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-xs font-sans">
                <thead className="text-white/55 uppercase tracking-wider text-[10px] border-b border-white/20">
                  <tr>
                    <th className="pb-3">Order Number</th>
                    <th className="pb-3">Customer</th>
                    <th className="pb-3">Status</th>
                    <th className="pb-3">Payment</th>
                    <th className="pb-3 text-right">Total</th>
                    <th className="pb-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/15">
                  {stats?.recentOrders?.map((ord: any) => (
                    <tr key={ord.id} className="hover:bg-white/[0.04] transition-colors">
                      <td className="py-3 font-mono font-bold text-white whitespace-nowrap">
                        #{String(ord.orderNumber).replace(/^#/, '')}
                      </td>
                      <td className="py-3">
                        <span className="text-white block">{ord.customerName}</span>
                        <span className="text-white/55 text-[11px] font-mono">{ord.customerPhone}</span>
                      </td>
                      <td className="py-3">
                        <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase bg-[#f20b18] text-white whitespace-nowrap">
                          {ord.orderStatus}
                        </span>
                      </td>
                      <td className="py-3 text-[11px] font-mono text-white/75 whitespace-nowrap">
                        {ord.paymentMethod} • {ord.paymentStatus}
                      </td>
                      <td className="py-3 text-right font-serif font-bold text-white text-sm whitespace-nowrap">
                        ₹{ord.grandTotal.toLocaleString('en-IN')}
                      </td>
                      <td className="py-3 text-right whitespace-nowrap">
                        <Link
                          href="/admin/orders"
                          className="text-white hover:text-[#f20b18] underline underline-offset-4 text-xs"
                        >
                          Manage →
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
