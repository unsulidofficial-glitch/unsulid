'use client';

import React, { useState, useEffect } from 'react';
import {
  Search,
  Download,
  CheckCircle2,
  RefreshCw,
  AlertCircle,
  Menu,
  XCircle,
} from 'lucide-react';
import { api } from '@/lib/api';

export default function AdminOrdersClient() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [paymentFilter, setPaymentFilter] = useState('');

  // Selected Order for Status Update Modal
  const [selectedOrder, setSelectedOrder] = useState<any | null>(null);
  const [newStatus, setNewStatus] = useState('');
  const [trackingAwb, setTrackingAwb] = useState('');
  const [courierName, setCourierName] = useState('');
  const [statusNotes, setStatusNotes] = useState('');
  const [updating, setUpdating] = useState(false);

  // 3-line Action Menu per order row + Store Cancellation Modal
  const [openMenuOrderId, setOpenMenuOrderId] = useState<string | null>(null);
  const [cancelTargetOrder, setCancelTargetOrder] = useState<any | null>(null);
  const [cancelReason, setCancelReason] = useState('Cancelled by Store Admin');
  const [cancelling, setCancelling] = useState(false);

  const [message, setMessage] = useState<{ text: string; isError: boolean } | null>(null);

  const loadOrders = () => {
    setLoading(true);
    api.admin
      .getOrders({
        search: search.trim() || undefined,
        status: statusFilter || undefined,
        paymentMethod: paymentFilter || undefined,
      })
      .then((res) => {
        if (res?.orders) setOrders(res.orders);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadOrders();
  }, [statusFilter, paymentFilter]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loadOrders();
  };

  const handleOpenStatusModal = (ord: any) => {
    setOpenMenuOrderId(null);
    setSelectedOrder(ord);
    setNewStatus(ord.orderStatus);
    setTrackingAwb(ord.shipment?.awbNumber || '');
    setCourierName(ord.shipment?.courierName || 'BlueDart Express Air');
    setStatusNotes('');
  };

  const handleUpdateStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrder) return;

    setUpdating(true);
    setMessage(null);

    try {
      const res = await api.admin.updateOrderStatus(selectedOrder.id, {
        orderStatus: newStatus,
        trackingAwb: trackingAwb.trim() || undefined,
        courierName: courierName.trim() || undefined,
        notes: statusNotes.trim() || undefined,
      });

      if (res?.success) {
        setMessage({ text: res.message, isError: false });
        setSelectedOrder(null);
        loadOrders();
      }
    } catch (err: any) {
      setMessage({ text: err.message || 'Failed to update order status', isError: true });
    } finally {
      setUpdating(false);
    }
  };

  const handleConfirmStoreCancel = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cancelTargetOrder) return;

    setCancelling(true);
    setMessage(null);
    try {
      const res = await api.admin.updateOrderStatus(cancelTargetOrder.id, {
        orderStatus: 'CANCELLED',
        notes: cancelReason.trim() || 'Cancelled by Store Admin',
      });
      if (res?.success) {
        setMessage({
          text: `Order #${String(cancelTargetOrder.orderNumber).replace(/^#/, '')} cancelled by store & inventory restored.`,
          isError: false,
        });
        setCancelTargetOrder(null);
        setCancelReason('Cancelled by Store Admin');
        loadOrders();
      }
    } catch (err: any) {
      setMessage({ text: err.message || 'Failed to cancel order', isError: true });
    } finally {
      setCancelling(false);
    }
  };

  const handleExportCsv = () => {
    window.open('/api/admin/reports/orders/export', '_blank');
  };

  return (
    <div className="space-y-6" onClick={() => openMenuOrderId && setOpenMenuOrderId(null)}>
      {/* Header */}
      <div className="pb-4 border-b border-white/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] uppercase font-mono tracking-[0.25em] text-[#E2B5BD] font-semibold block mb-1">
            FULFILLMENT DESK
          </span>
          <h1 className="font-serif text-3xl font-medium text-white">Order Management</h1>
          <p className="text-xs text-white/50 font-sans mt-1">
            Track customer orders, update dispatch statuses, and manage store cancellations.
          </p>
        </div>

        <button
          onClick={handleExportCsv}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-[#0E1014] hover:border-white/25 text-white text-xs font-sans font-medium border border-white/[0.1] transition-colors self-start sm:self-center"
        >
          <Download className="w-3.5 h-3.5 text-[#E2B5BD]" />
          <span>Export Orders CSV</span>
        </button>
      </div>

      {message && (
        <div
          className={`p-3.5 rounded-lg text-xs font-sans flex items-center gap-2 border ${
            message.isError
              ? 'bg-[#3A0911]/80 border-[#8D1B2B]/60 text-white'
              : 'bg-emerald-950/60 border-emerald-700/60 text-emerald-200'
          }`}
        >
          {message.isError ? (
            <AlertCircle className="w-4 h-4 shrink-0 text-[#F39CA8]" />
          ) : (
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
          )}
          <span>{message.text}</span>
        </div>
      )}

      {/* Filter and Search Bar — Vercel Charcoal Frame */}
      <div className="p-4 rounded-lg bg-[#0E1014] border border-white/[0.09] flex flex-col sm:flex-row gap-3 items-center justify-between">
        <form onSubmit={handleSearchSubmit} className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-white/40 absolute left-3 top-2.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by order ID or phone..."
            className="w-full bg-[#08090B] border border-white/[0.12] rounded-md py-2 pl-9 pr-4 text-xs text-white placeholder:text-white/35 focus:outline-none focus:border-white/35"
          />
        </form>

        <div className="flex items-center gap-2.5 w-full sm:w-auto flex-wrap">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-[#08090B] border border-white/[0.12] rounded-md px-3 py-2 text-xs text-white focus:outline-none focus:border-white/35"
          >
            <option value="">All Statuses</option>
            <option value="CONFIRMED">CONFIRMED</option>
            <option value="PROCESSING">PROCESSING</option>
            <option value="PACKED">PACKED</option>
            <option value="SHIPPED">SHIPPED</option>
            <option value="DELIVERED">DELIVERED</option>
            <option value="CANCELLED">CANCELLED</option>
          </select>

          <select
            value={paymentFilter}
            onChange={(e) => setPaymentFilter(e.target.value)}
            className="bg-[#08090B] border border-white/[0.12] rounded-md px-3 py-2 text-xs text-white focus:outline-none focus:border-white/35"
          >
            <option value="">All Payment Types</option>
            <option value="PREPAID">Prepaid (Razorpay)</option>
            <option value="COD">Cash on Delivery (COD)</option>
          </select>

          <button
            onClick={loadOrders}
            className="p-2 rounded-md bg-[#16181E] border border-white/[0.1] hover:border-white/25 text-white"
            aria-label="Refresh orders"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Orders Table — Vercel Midnight Black & Charcoal Frame */}
      <div className="p-5 sm:p-6 rounded-lg bg-[#0E1014] border border-white/[0.09] overflow-x-auto">
        <table className="w-full text-left text-xs font-sans">
          <thead className="text-white/45 uppercase tracking-wider text-[10px] border-b border-white/[0.08]">
            <tr>
              <th className="pb-3">Order Number</th>
              <th className="pb-3">Customer Contact</th>
              <th className="pb-3">Items Summary</th>
              <th className="pb-3">Status</th>
              <th className="pb-3">Payment</th>
              <th className="pb-3">Grand Total</th>
              <th className="pb-3 text-right">Fulfillment</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.06]">
            {orders.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-8 text-center text-white/40">
                  No orders match the selected criteria.
                </td>
              </tr>
            ) : (
              orders.map((ord) => {
                const canCancel = ord.orderStatus !== 'CANCELLED' && ord.orderStatus !== 'DELIVERED';
                const isMenuOpen = openMenuOrderId === ord.id;

                return (
                  <tr key={ord.id} className="hover:bg-white/[0.03] transition-colors">
                    <td className="py-4">
                      <span className="font-mono font-bold text-sm text-white block">
                        #{String(ord.orderNumber).replace(/^#/, '')}
                      </span>
                      <span className="text-[10px] text-white/40 font-mono">
                        {new Date(ord.createdAt).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </td>

                    <td className="py-4">
                      <strong className="text-white block">{ord.customerSnapshot?.name}</strong>
                      <span className="text-[11px] font-mono text-white/65">
                        {ord.customerSnapshot?.phone}
                      </span>
                      <span className="text-[11px] text-white/40 block">
                        {ord.addressSnapshot?.city}, {ord.addressSnapshot?.state}
                      </span>
                    </td>

                    <td className="py-4 max-w-xs truncate text-white/75">
                      {ord.items.map((i: any) => `${i.productName} (x${i.quantity})`).join(', ')}
                    </td>

                    <td className="py-4">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-mono font-semibold uppercase ${
                          ord.orderStatus === 'DELIVERED'
                            ? 'bg-emerald-950/80 border border-emerald-700/50 text-emerald-300'
                            : ord.orderStatus === 'CANCELLED'
                            ? 'bg-[#3A0911] border border-[#8D1B2B]/60 text-[#F39CA8]'
                            : 'bg-[#5B0F18]/70 border border-[#8D1B2B]/40 text-white'
                        }`}
                      >
                        {ord.orderStatus}
                      </span>
                    </td>

                    <td className="py-4 font-mono text-[11px]">
                      <span className="text-white block uppercase font-semibold">
                        {ord.paymentMethod}
                      </span>
                      <span
                        className={
                          ord.paymentStatus === 'PAID' ? 'text-emerald-400' : 'text-white/55'
                        }
                      >
                        {ord.paymentStatus}
                      </span>
                    </td>

                    <td className="py-4 font-serif font-bold text-sm text-white">
                      ₹{ord.grandTotal.toLocaleString('en-IN')}
                    </td>

                    <td className="py-4 text-right">
                      <div className="inline-flex items-center justify-end gap-1.5 relative">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleOpenStatusModal(ord);
                          }}
                          className="px-3 py-1.5 rounded-md bg-white hover:bg-neutral-200 text-[#08090B] text-xs font-semibold transition-colors cursor-pointer"
                        >
                          Update Status
                        </button>

                        {/* 3-line Action Menu beside Update Status (includes Cancel Order by Store) */}
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setOpenMenuOrderId(isMenuOpen ? null : ord.id);
                          }}
                          aria-label="Order actions menu"
                          className="p-1.5 rounded-md bg-[#16181E] border border-white/[0.12] hover:border-white/30 text-white/80 hover:text-white transition-colors cursor-pointer"
                        >
                          <Menu className="w-4 h-4" />
                        </button>

                        {isMenuOpen && (
                          <div
                            onClick={(e) => e.stopPropagation()}
                            className="absolute right-0 top-full mt-1.5 z-40 w-48 rounded-lg bg-[#0B0C0F] border border-white/15 shadow-2xl py-1.5 text-left"
                          >
                            <button
                              type="button"
                              onClick={() => handleOpenStatusModal(ord)}
                              className="w-full px-3.5 py-2 text-xs text-white/85 hover:bg-white/[0.06] flex items-center gap-2 transition-colors"
                            >
                              <RefreshCw className="w-3.5 h-3.5 text-white/60" />
                              <span>Update Status / AWB</span>
                            </button>

                            {canCancel ? (
                              <button
                                type="button"
                                onClick={() => {
                                  setOpenMenuOrderId(null);
                                  setCancelTargetOrder(ord);
                                }}
                                className="w-full px-3.5 py-2 text-xs text-[#F39CA8] hover:bg-[#5B0F18]/40 flex items-center gap-2 transition-colors font-medium"
                              >
                                <XCircle className="w-3.5 h-3.5 text-[#F39CA8]" />
                                <span>Cancel Order (Store)</span>
                              </button>
                            ) : (
                              <div className="px-3.5 py-2 text-[11px] text-white/35 font-mono">
                                Order already {ord.orderStatus.toLowerCase()}
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Status Update Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-md bg-[#0E1014] rounded-xl border border-white/15 border-t-2 border-t-[#7A1624] p-6 sm:p-8 shadow-2xl text-white">
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-white/10">
              <div>
                <span className="text-[10px] uppercase font-mono tracking-widest text-[#E2B5BD] font-bold block">
                  ORDER FULFILLMENT
                </span>
                <h2 className="font-serif text-xl font-bold">
                  #{String(selectedOrder.orderNumber).replace(/^#/, '')}
                </h2>
              </div>
              <button
                onClick={() => setSelectedOrder(null)}
                className="text-white/60 hover:text-white"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleUpdateStatus} className="space-y-4 text-xs font-sans">
              <div>
                <label className="block text-white/70 font-medium mb-1.5">Fulfillment Stage</label>
                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value)}
                  className="w-full bg-[#08090B] border border-white/15 rounded-md px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-white/40"
                >
                  <option value="CONFIRMED">CONFIRMED (Ready to pack in Surat)</option>
                  <option value="PROCESSING">PROCESSING (Compounding &amp; Inspection)</option>
                  <option value="PACKED">PACKED (Sealed in velvet coffret)</option>
                  <option value="SHIPPED">SHIPPED (Handed to Express Courier)</option>
                  <option value="OUT_FOR_DELIVERY">OUT_FOR_DELIVERY</option>
                  <option value="DELIVERED">DELIVERED (Fulfilled)</option>
                  <option value="CANCELLED">CANCELLED (Restores Stock)</option>
                </select>
              </div>

              <div>
                <label className="block text-white/70 font-medium mb-1">Courier Partner</label>
                <input
                  type="text"
                  value={courierName}
                  onChange={(e) => setCourierName(e.target.value)}
                  className="w-full bg-[#08090B] border border-white/15 rounded-md px-3.5 py-2.5 text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-white/70 font-medium mb-1">
                  Airway Bill Number (AWB)
                </label>
                <input
                  type="text"
                  value={trackingAwb}
                  onChange={(e) => setTrackingAwb(e.target.value)}
                  className="w-full bg-[#08090B] border border-white/15 rounded-md px-3.5 py-2.5 text-xs font-mono text-white"
                />
              </div>

              <div>
                <label className="block text-white/70 font-medium mb-1">
                  Fulfillment Notes / Cancellation Reason
                </label>
                <textarea
                  rows={2}
                  value={statusNotes}
                  onChange={(e) => setStatusNotes(e.target.value)}
                  placeholder="Optional status change remarks..."
                  className="w-full bg-[#08090B] border border-white/15 rounded-md p-3 text-xs text-white"
                />
              </div>

              <div className="pt-3 flex gap-3">
                <button
                  type="button"
                  onClick={() => setSelectedOrder(null)}
                  className="flex-1 py-2.5 rounded-md border border-white/15 text-xs font-semibold hover:bg-white/5"
                >
                  Close
                </button>
                <button
                  type="submit"
                  disabled={updating}
                  className="flex-1 py-2.5 rounded-md bg-white text-[#08090B] font-semibold text-xs hover:bg-neutral-200"
                >
                  {updating ? 'Updating...' : 'Commit Status'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Store Cancellation Confirmation Modal */}
      {cancelTargetOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-md bg-[#0E1014] rounded-xl border border-[#8D1B2B]/60 p-6 shadow-2xl text-white">
            <div className="flex items-center justify-between mb-3 pb-3 border-b border-white/10">
              <div>
                <span className="text-[10px] uppercase font-mono tracking-widest text-[#F39CA8] font-bold block">
                  STORE CANCELLATION
                </span>
                <h2 className="font-serif text-xl font-bold">
                  Cancel #{String(cancelTargetOrder.orderNumber).replace(/^#/, '')}?
                </h2>
              </div>
              <button
                onClick={() => setCancelTargetOrder(null)}
                className="text-white/60 hover:text-white"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleConfirmStoreCancel} className="space-y-4 text-xs font-sans">
              <p className="text-white/65 leading-relaxed">
                Cancelling this order for <strong className="text-white">{cancelTargetOrder.customerSnapshot?.name}</strong>{' '}
                (₹{cancelTargetOrder.grandTotal?.toLocaleString('en-IN')}) will mark it as{' '}
                <strong className="text-[#F39CA8]">CANCELLED</strong> and restore product stock automatically.
              </p>

              <div>
                <label className="block text-white/75 font-medium mb-1.5">Cancellation Reason</label>
                <input
                  type="text"
                  required
                  value={cancelReason}
                  onChange={(e) => setCancelReason(e.target.value)}
                  className="w-full bg-[#08090B] border border-white/15 rounded-md px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-[#8D1B2B]"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setCancelTargetOrder(null)}
                  className="flex-1 py-2.5 rounded-md border border-white/15 text-xs font-semibold hover:bg-white/5"
                >
                  Keep Order
                </button>
                <button
                  type="submit"
                  disabled={cancelling}
                  className="flex-1 py-2.5 rounded-md bg-gradient-to-r from-[#6E121E] to-[#4A0B14] border border-[#9E1C2E]/60 text-white font-semibold text-xs hover:from-[#821625] hover:to-[#5C0E19]"
                >
                  {cancelling ? 'Cancelling...' : 'Confirm Cancel'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
