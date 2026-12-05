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
  Pin,
  Printer,
  Mail,
  Trash2,
  Check,
  Copy,
} from 'lucide-react';
import { api } from '@/lib/api';

async function downloadAuthenticatedPdf(url: string, filename: string) {
  const token =
    typeof window !== 'undefined' ? localStorage.getItem('unsulid_admin_token') : null;
  const res = await fetch(url, {
    method: 'GET',
    headers: token
      ? {
          Authorization: `Bearer ${token}`,
          'x-admin-token': token,
        }
      : {},
    credentials: 'include',
  });

  if (!res.ok) {
    throw new Error('Failed to generate shipping labels PDF.');
  }

  const blob = await res.blob();
  const bridge = typeof window !== 'undefined' ? (window as any).AndroidBridge : null;

  if (bridge?.saveBase64Pdf) {
    const reader = new FileReader();
    reader.onloadend = () => {
      const dataUrl = String(reader.result || '');
      const base64 = dataUrl.includes(',') ? dataUrl.split(',')[1] : dataUrl;
      if (base64) {
        bridge.saveBase64Pdf(filename, base64);
      }
    };
    reader.readAsDataURL(blob);
    return;
  }

  const blobUrl = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = blobUrl;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(blobUrl), 5000);
}

export default function AdminOrdersClient() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [paymentFilter, setPaymentFilter] = useState('');
  const [downloadingPdf, setDownloadingPdf] = useState(false);

  // Confirming individual PENDING order
  const [confirmingOrderId, setConfirmingOrderId] = useState<string | null>(null);

  // Status Update Modal (only shown after Confirm)
  const [selectedOrder, setSelectedOrder] = useState<any | null>(null);
  const [newStatus, setNewStatus] = useState('');
  const [trackingAwb, setTrackingAwb] = useState('');
  const [courierName, setCourierName] = useState('');
  const [statusNotes, setStatusNotes] = useState('');
  const [updating, setUpdating] = useState(false);

  // 3-Line Menu Popover + Cancel / Remove / Mail Box Modals
  const [openMenuOrderId, setOpenMenuOrderId] = useState<string | null>(null);
  const [cancelTargetOrder, setCancelTargetOrder] = useState<any | null>(null);
  const [cancelReason, setCancelReason] = useState('Cancelled by Store Admin');
  const [cancelling, setCancelling] = useState(false);

  const [removeTargetOrder, setRemoveTargetOrder] = useState<any | null>(null);
  const [removing, setRemoving] = useState(false);

  const [mailTargetOrder, setMailTargetOrder] = useState<any | null>(null);
  const [copiedMail, setCopiedMail] = useState(false);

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

  const handleConfirmOrder = async (ord: any) => {
    setConfirmingOrderId(ord.id);
    setMessage(null);
    try {
      const res = await api.admin.updateOrderStatus(ord.id, {
        orderStatus: 'CONFIRMED',
      });
      if (res?.success) {
        setMessage({
          text: `Order #${String(ord.orderNumber).replace(/^#/, '')} CONFIRMED and ready for shipping labels.`,
          isError: false,
        });
        loadOrders();
      }
    } catch (err: any) {
      setMessage({ text: err.message || 'Failed to confirm order', isError: true });
    } finally {
      setConfirmingOrderId(null);
    }
  };

  const handleTogglePin = async (ord: any) => {
    setOpenMenuOrderId(null);
    try {
      const res = await api.admin.pinOrder(ord.id);
      if (res?.success) {
        setMessage({
          text: `Order #${String(ord.orderNumber).replace(/^#/, '')} ${res.isPinned ? 'pinned to top' : 'unpinned'}.`,
          isError: false,
        });
        loadOrders();
      }
    } catch (err: any) {
      setMessage({ text: err.message || 'Failed to update pin state', isError: true });
    }
  };

  const handleDownloadConfirmedLabelsPdf = async () => {
    setDownloadingPdf(true);
    setMessage(null);
    try {
      await downloadAuthenticatedPdf(
        '/api/admin/reports/labels/pdf',
        'unsulid-confirmed-labels.pdf'
      );
      setMessage({
        text: 'Confirmed shipping labels PDF ready and downloaded.',
        isError: false,
      });
    } catch (err: any) {
      setMessage({ text: err.message || 'Could not download shipping labels PDF', isError: true });
    } finally {
      setDownloadingPdf(false);
    }
  };

  const handleDownloadSingleLabel = async (ord: any) => {
    setOpenMenuOrderId(null);
    setMessage(null);
    try {
      const cleanNo = String(ord.orderNumber || ord.id).replace(/[^a-zA-Z0-9-]/g, '');
      await downloadAuthenticatedPdf(
        `/api/admin/orders/${ord.id}/label/pdf`,
        `unsulid-label-${cleanNo}.pdf`
      );
      setMessage({
        text: `Shipping label PDF downloaded for #${String(ord.orderNumber).replace(/^#/, '')}.`,
        isError: false,
      });
    } catch (err: any) {
      setMessage({ text: err.message || 'Could not download order label PDF', isError: true });
    }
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

  const handleConfirmStoreCancel = async () => {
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
          text: `Order #${String(cancelTargetOrder.orderNumber).replace(/^#/, '')} cancelled & inventory restored.`,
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

  const handleRemoveCancelledOrder = async () => {
    if (!removeTargetOrder) return;
    setRemoving(true);
    setMessage(null);
    try {
      const res = await api.admin.deleteCancelledOrder(removeTargetOrder.id);
      if (res?.success) {
        setMessage({ text: res.message, isError: false });
        setRemoveTargetOrder(null);
        loadOrders();
      }
    } catch (err: any) {
      setMessage({ text: err.message || 'Failed to remove cancelled order', isError: true });
    } finally {
      setRemoving(false);
    }
  };

  const handleExportCsv = () => {
    window.open('/api/admin/reports/orders/export', '_blank');
  };

  const renderOrderMenuPopup = (ord: any) => {
    const isCancelled = ord.orderStatus === 'CANCELLED';
    const isDelivered = ord.orderStatus === 'DELIVERED';

    return (
      <div
        onClick={(e) => e.stopPropagation()}
        className="absolute right-0 bottom-full mb-1.5 z-40 w-40 rounded-md bg-black border border-white/40 shadow-2xl overflow-hidden py-1"
      >
        {isCancelled ? (
          <button
            type="button"
            onClick={() => {
              setOpenMenuOrderId(null);
              setRemoveTargetOrder(ord);
            }}
            className="w-full px-3 py-2 text-left text-xs font-mono font-bold text-[#f20b18] hover:bg-[#f20b18] hover:text-white flex items-center gap-2 transition-colors cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5 shrink-0" />
            <span>Remove Order</span>
          </button>
        ) : (
          <>
            {/* 1. Pin Order */}
            <button
              type="button"
              onClick={() => handleTogglePin(ord)}
              className="w-full px-3 py-2 text-left text-xs font-mono text-white hover:bg-white/10 flex items-center gap-2 transition-colors cursor-pointer"
            >
              <Pin className={`w-3.5 h-3.5 shrink-0 ${ord.isPinned ? 'text-[#f20b18]' : 'text-white/75'}`} />
              <span>{ord.isPinned ? 'Unpin Order' : 'Pin Order'}</span>
            </button>

            {/* 2. Print Label */}
            <button
              type="button"
              onClick={() => handleDownloadSingleLabel(ord)}
              className="w-full px-3 py-2 text-left text-xs font-mono text-white hover:bg-white/10 flex items-center gap-2 transition-colors cursor-pointer border-t border-white/15"
            >
              <Printer className="w-3.5 h-3.5 shrink-0 text-white/75" />
              <span>Print Label</span>
            </button>

            {/* 3. Mail Box */}
            <button
              type="button"
              onClick={() => {
                setOpenMenuOrderId(null);
                setCopiedMail(false);
                setMailTargetOrder(ord);
              }}
              className="w-full px-3 py-2 text-left text-xs font-mono text-white hover:bg-white/10 flex items-center gap-2 transition-colors cursor-pointer border-t border-white/15"
            >
              <Mail className="w-3.5 h-3.5 shrink-0 text-white/75" />
              <span>Mail Box</span>
            </button>

            {/* 4. Cancel */}
            {!isDelivered && (
              <button
                type="button"
                onClick={() => {
                  setOpenMenuOrderId(null);
                  setCancelTargetOrder(ord);
                }}
                className="w-full px-3 py-2 text-left text-xs font-mono font-bold text-[#f20b18] hover:bg-[#f20b18] hover:text-white flex items-center gap-2 transition-colors cursor-pointer border-t border-white/15"
              >
                <XCircle className="w-3.5 h-3.5 shrink-0" />
                <span>Cancel Order</span>
              </button>
            )}
          </>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-6" onClick={() => openMenuOrderId && setOpenMenuOrderId(null)}>
      {/* Header */}
      <div className="pb-4 border-b border-white/25 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] uppercase font-mono tracking-[0.25em] text-[#f20b18] font-bold block mb-1">
            FULFILLMENT DESK
          </span>
          <h1 className="font-serif text-3xl font-semibold text-white">Order Management</h1>
          <p className="text-xs text-white/60 font-sans mt-1">
            Confirm incoming buyer orders, print stacked shipping labels PDF, and manage fulfillment.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start sm:self-center">
          <button
            type="button"
            onClick={handleDownloadConfirmedLabelsPdf}
            disabled={downloadingPdf}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-[#f20b18] hover:bg-[#d90915] text-white text-xs font-sans font-bold border border-[#f20b18] transition-colors cursor-pointer disabled:opacity-60"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>
              {downloadingPdf ? 'Preparing Labels...' : 'Confirmed Labels PDF'}
            </span>
          </button>

          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-2 px-3 py-2 rounded-md bg-black hover:bg-white/10 text-white text-xs font-sans font-medium border border-white/30 transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-white/75" />
            <span>CSV</span>
          </button>
        </div>
      </div>

      {message && (
        <div
          className={`p-3.5 rounded-md text-xs font-sans flex items-center gap-2 border ${
            message.isError
              ? 'bg-black border-[#f20b18] text-white'
              : 'bg-black border-white/40 text-white'
          }`}
        >
          {message.isError ? (
            <AlertCircle className="w-4 h-4 shrink-0 text-[#f20b18]" />
          ) : (
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
          )}
          <span>{message.text}</span>
        </div>
      )}

      {/* Filter and Search Bar — Pure Black + White Border */}
      <div className="p-4 rounded-md bg-black border border-white/25 flex flex-col sm:flex-row gap-3 items-center justify-between">
        <form onSubmit={handleSearchSubmit} className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-white/50 absolute left-3 top-2.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by order ID or phone..."
            className="w-full bg-black border border-white/25 rounded-md py-2 pl-9 pr-4 text-xs text-white placeholder:text-white/40 focus:outline-none focus:border-white"
          />
        </form>

        <div className="flex items-center gap-2 w-full sm:w-auto flex-wrap">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="flex-1 sm:flex-none bg-black border border-white/25 rounded-md px-3 py-2 text-xs text-white focus:outline-none focus:border-white"
          >
            <option value="">All Statuses</option>
            <option value="PENDING">PENDING CONFIRMATION</option>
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
            className="flex-1 sm:flex-none bg-black border border-white/25 rounded-md px-3 py-2 text-xs text-white focus:outline-none focus:border-white"
          >
            <option value="">All Payment Types</option>
            <option value="PREPAID">Prepaid</option>
            <option value="COD">COD</option>
          </select>

          <button
            onClick={loadOrders}
            className="p-2 rounded-md bg-black border border-white/25 hover:border-white text-white cursor-pointer"
            aria-label="Refresh orders"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Orders Container */}
      <div className="p-3 sm:p-6 rounded-md bg-black border border-white/25">
        {orders.length === 0 ? (
          <div className="py-10 text-center text-xs text-white/50">
            No orders match the selected criteria.
          </div>
        ) : (
          <>
            {/* MOBILE ONE-VIEW COMPACT LIST */}
            <div className="md:hidden divide-y divide-white/20">
              {orders.map((ord) => {
                const isPendingConfirm = ord.orderStatus === 'PENDING';
                const isMenuOpen = openMenuOrderId === ord.id;
                const itemSummary = ord.items
                  .map((i: any) => `${i.productName} x${i.quantity}`)
                  .join(', ');

                return (
                  <div key={ord.id} className="py-3 flex flex-col gap-1.5 relative">
                    <div className="flex items-center justify-between gap-1.5">
                      <div className="flex items-center gap-1.5 min-w-0">
                        {ord.isPinned && <Pin className="w-3 h-3 text-[#f20b18] shrink-0" />}
                        <span className="font-mono font-bold text-[11px] text-white whitespace-nowrap">
                          #{String(ord.orderNumber).replace(/^#/, '')}
                        </span>
                        <span
                          className={`px-1.5 py-0.5 rounded text-[8.5px] font-mono font-bold uppercase whitespace-nowrap truncate max-w-[95px] ${
                            ord.orderStatus === 'CANCELLED'
                              ? 'bg-black border border-[#f20b18] text-[#f20b18]'
                              : ord.orderStatus === 'DELIVERED'
                              ? 'bg-white text-black'
                              : ord.orderStatus === 'PENDING'
                              ? 'bg-amber-500 text-black'
                              : 'bg-[#f20b18] text-white'
                          }`}
                        >
                          {ord.orderStatus}
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0 relative">
                        <span className="font-mono font-bold text-xs text-emerald-400 whitespace-nowrap">
                          ₹{ord.grandTotal.toLocaleString('en-IN')}
                        </span>

                        {isPendingConfirm ? (
                          <button
                            type="button"
                            disabled={confirmingOrderId === ord.id}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleConfirmOrder(ord);
                            }}
                            className="px-2 py-1 rounded bg-emerald-500 text-black text-[10px] font-bold hover:bg-emerald-400 whitespace-nowrap cursor-pointer inline-flex items-center gap-1"
                          >
                            <Check className="w-3 h-3" />
                            <span>{confirmingOrderId === ord.id ? '...' : 'Confirm'}</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleOpenStatusModal(ord);
                            }}
                            className="px-2 py-1 rounded bg-white text-black text-[10px] font-bold hover:bg-neutral-200 whitespace-nowrap cursor-pointer"
                          >
                            Status
                          </button>
                        )}

                        <div className="relative">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setOpenMenuOrderId(isMenuOpen ? null : ord.id);
                            }}
                            aria-label="Order actions menu"
                            className="p-1 rounded bg-black border border-white/35 text-white hover:border-[#f20b18] cursor-pointer"
                          >
                            <Menu className="w-3.5 h-3.5" />
                          </button>

                          {isMenuOpen && renderOrderMenuPopup(ord)}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2 text-[10px] font-mono text-white/65">
                      <span className="truncate">
                        {ord.customerSnapshot?.name} • {ord.customerSnapshot?.phone} • {itemSummary}
                      </span>
                      <span className="shrink-0 text-white/80">
                        {ord.paymentMethod} {ord.paymentStatus}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* DESKTOP VERCEL TABLE */}
            <div className="hidden md:block overflow-visible">
              <table className="w-full text-left text-xs font-sans">
                <thead className="text-white/55 uppercase tracking-wider text-[10px] border-b border-white/20">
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
                <tbody className="divide-y divide-white/15">
                  {orders.map((ord) => {
                    const isPendingConfirm = ord.orderStatus === 'PENDING';
                    const isMenuOpen = openMenuOrderId === ord.id;

                    return (
                      <tr key={ord.id} className="hover:bg-white/[0.04] transition-colors">
                        <td className="py-4 whitespace-nowrap">
                          <div className="flex items-center gap-1.5">
                            {ord.isPinned && (
                              <Pin className="w-3.5 h-3.5 text-[#f20b18] shrink-0" />
                            )}
                            <span className="font-mono font-bold text-sm text-white block">
                              #{String(ord.orderNumber).replace(/^#/, '')}
                            </span>
                          </div>
                          <span className="text-[10px] text-white/50 font-mono">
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
                          <span className="text-[11px] font-mono text-white/75">
                            {ord.customerSnapshot?.phone}
                          </span>
                          <span className="text-[11px] text-white/50 block">
                            {ord.addressSnapshot?.city}, {ord.addressSnapshot?.state}
                          </span>
                        </td>

                        <td className="py-4 max-w-xs truncate text-white/80">
                          {ord.items.map((i: any) => `${i.productName} (x${i.quantity})`).join(', ')}
                        </td>

                        <td className="py-4 whitespace-nowrap">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase ${
                              ord.orderStatus === 'CANCELLED'
                                ? 'bg-black border border-[#f20b18] text-[#f20b18]'
                                : ord.orderStatus === 'DELIVERED'
                                ? 'bg-white text-black'
                                : ord.orderStatus === 'PENDING'
                                ? 'bg-amber-500 text-black'
                                : 'bg-[#f20b18] text-white'
                            }`}
                          >
                            {ord.orderStatus}
                          </span>
                        </td>

                        <td className="py-4 font-mono text-[11px] whitespace-nowrap">
                          <span className="text-white block uppercase font-semibold">
                            {ord.paymentMethod}
                          </span>
                          <span className="text-white/60">{ord.paymentStatus}</span>
                        </td>

                        <td className="py-4 font-serif font-bold text-sm text-emerald-400 whitespace-nowrap">
                          ₹{ord.grandTotal.toLocaleString('en-IN')}
                        </td>

                        <td className="py-4 text-right whitespace-nowrap">
                          <div className="inline-flex items-center justify-end gap-2 relative">
                            {isPendingConfirm ? (
                              <button
                                type="button"
                                disabled={confirmingOrderId === ord.id}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleConfirmOrder(ord);
                                }}
                                className="px-3.5 py-1.5 rounded bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-bold transition-colors cursor-pointer inline-flex items-center gap-1.5"
                              >
                                <Check className="w-3.5 h-3.5" />
                                <span>{confirmingOrderId === ord.id ? 'Confirming...' : 'Confirm'}</span>
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleOpenStatusModal(ord);
                                }}
                                className="px-3 py-1.5 rounded bg-white hover:bg-neutral-200 text-black text-xs font-bold transition-colors cursor-pointer"
                              >
                                Status
                              </button>
                            )}

                            <div className="relative">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setOpenMenuOrderId(isMenuOpen ? null : ord.id);
                                }}
                                aria-label="Order actions menu"
                                className="p-1.5 rounded bg-black border border-white/35 hover:border-[#f20b18] text-white transition-colors cursor-pointer"
                              >
                                <Menu className="w-4 h-4" />
                              </button>

                              {isMenuOpen && renderOrderMenuPopup(ord)}
                            </div>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>

      {/* Status Update Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-xs">
          <div className="w-full max-w-md bg-black rounded-lg border border-white/35 p-6 sm:p-8 text-white">
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-white/20">
              <div>
                <span className="text-[10px] uppercase font-mono tracking-widest text-[#f20b18] font-bold block">
                  ORDER FULFILLMENT
                </span>
                <h2 className="font-serif text-xl font-bold">
                  #{String(selectedOrder.orderNumber).replace(/^#/, '')}
                </h2>
              </div>
              <button
                onClick={() => setSelectedOrder(null)}
                className="text-white/70 hover:text-white"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleUpdateStatus} className="space-y-4 text-xs font-sans">
              <div>
                <label className="block text-white/80 font-medium mb-1.5">Fulfillment Stage</label>
                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value)}
                  className="w-full bg-black border border-white/25 rounded-md px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-white"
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
                <label className="block text-white/80 font-medium mb-1">Courier Partner</label>
                <input
                  type="text"
                  value={courierName}
                  onChange={(e) => setCourierName(e.target.value)}
                  className="w-full bg-black border border-white/25 rounded-md px-3.5 py-2.5 text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-white/80 font-medium mb-1">
                  Airway Bill Number (AWB)
                </label>
                <input
                  type="text"
                  value={trackingAwb}
                  onChange={(e) => setTrackingAwb(e.target.value)}
                  className="w-full bg-black border border-white/25 rounded-md px-3.5 py-2.5 text-xs font-mono text-white"
                />
              </div>

              <div>
                <label className="block text-white/80 font-medium mb-1">
                  Fulfillment Notes / Cancellation Reason
                </label>
                <textarea
                  rows={2}
                  value={statusNotes}
                  onChange={(e) => setStatusNotes(e.target.value)}
                  placeholder="Optional status change remarks..."
                  className="w-full bg-black border border-white/25 rounded-md p-3 text-xs text-white"
                />
              </div>

              <div className="pt-3 flex gap-3">
                <button
                  type="button"
                  onClick={() => setSelectedOrder(null)}
                  className="flex-1 py-2.5 rounded-md border border-white/30 text-xs font-semibold hover:bg-white/10"
                >
                  Close
                </button>
                <button
                  type="submit"
                  disabled={updating}
                  className="flex-1 py-2.5 rounded-md bg-white text-black font-bold text-xs hover:bg-neutral-200"
                >
                  {updating ? 'Updating...' : 'Commit Status'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Mail Box Modal */}
      {mailTargetOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-xs">
          <div className="w-full max-w-md bg-black rounded-lg border border-white/35 p-6 text-white shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-white/20 pb-3">
              <div>
                <span className="text-[10px] font-mono uppercase tracking-widest text-[#f20b18] font-bold block">
                  CUSTOMER MAIL BOX
                </span>
                <h2 className="font-serif text-xl font-semibold">
                  Order #{String(mailTargetOrder.orderNumber).replace(/^#/, '')}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setMailTargetOrder(null)}
                className="text-white/70 hover:text-white"
              >
                ✕
              </button>
            </div>

            <div className="p-3.5 rounded-md bg-black border border-white/20 text-xs space-y-1.5 font-sans">
              <div className="flex justify-between">
                <span className="text-white/55">Customer:</span>
                <strong className="text-white">{mailTargetOrder.customerSnapshot?.name}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-white/55">Email:</span>
                <strong className="text-white font-mono">
                  {mailTargetOrder.customerSnapshot?.email || 'Not provided'}
                </strong>
              </div>
              <div className="flex justify-between">
                <span className="text-white/55">Phone:</span>
                <strong className="text-white font-mono">
                  {mailTargetOrder.customerSnapshot?.phone}
                </strong>
              </div>
              <div className="pt-2 border-t border-white/15 text-white/75">
                {mailTargetOrder.addressSnapshot?.houseBuilding},{' '}
                {mailTargetOrder.addressSnapshot?.streetLocality},{' '}
                {mailTargetOrder.addressSnapshot?.city}, {mailTargetOrder.addressSnapshot?.state} -{' '}
                {mailTargetOrder.addressSnapshot?.pinCode}
              </div>
            </div>

            <div className="flex gap-2">
              {mailTargetOrder.customerSnapshot?.email ? (
                <a
                  href={`mailto:${mailTargetOrder.customerSnapshot.email}?subject=${encodeURIComponent(
                    `UNSULID Order #${String(mailTargetOrder.orderNumber).replace(/^#/, '')} Update`
                  )}&body=${encodeURIComponent(
                    `Dear ${mailTargetOrder.customerSnapshot?.name || 'Customer'},\n\nThank you for your UNSULID order #${String(mailTargetOrder.orderNumber).replace(/^#/, '')}.\nCurrent Status: ${mailTargetOrder.orderStatus}\n\nWarm regards,\nUNSULID Concierge`
                  )}`}
                  className="flex-1 py-2.5 rounded-md bg-[#f20b18] text-white text-xs font-bold text-center hover:bg-[#d90915]"
                >
                  Open Mail App
                </a>
              ) : null}

              <button
                type="button"
                onClick={() => {
                  const summary = `Order #${String(mailTargetOrder.orderNumber).replace(/^#/, '')} | ${mailTargetOrder.customerSnapshot?.name} | ${mailTargetOrder.customerSnapshot?.email || ''} | ${mailTargetOrder.customerSnapshot?.phone}`;
                  navigator.clipboard?.writeText(summary).catch(() => {});
                  setCopiedMail(true);
                }}
                className="flex-1 py-2.5 rounded-md border border-white/30 bg-black text-white text-xs font-semibold hover:bg-white/10 inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>{copiedMail ? 'Copied!' : 'Copy Details'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Mid-Screen Confirmation Popup: "Are you sure cancel this item?" */}
      {cancelTargetOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-xs">
          <div className="w-full max-w-sm bg-black rounded-lg border border-white/35 p-6 text-white text-center shadow-2xl">
            <div className="w-12 h-12 rounded-full border border-[#f20b18] text-[#f20b18] flex items-center justify-center mx-auto mb-4">
              <XCircle className="w-6 h-6" />
            </div>

            <span className="text-[10px] uppercase font-mono tracking-widest text-[#f20b18] font-bold block mb-1">
              CONFIRM CANCELLATION
            </span>
            <h2 className="font-serif text-xl font-semibold text-white mb-2">
              Are you sure cancel this item?
            </h2>
            <p className="text-xs text-white/70 font-sans mb-4 leading-relaxed">
              Order <strong className="text-white font-mono">#{String(cancelTargetOrder.orderNumber).replace(/^#/, '')}</strong> •{' '}
              {cancelTargetOrder.customerSnapshot?.name} (₹{cancelTargetOrder.grandTotal?.toLocaleString('en-IN')})
            </p>

            <input
              type="text"
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              placeholder="Cancellation reason (optional)"
              className="w-full bg-black border border-white/25 rounded-md px-3 py-2 text-xs text-white text-center mb-5 focus:outline-none focus:border-white"
            />

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setCancelTargetOrder(null)}
                disabled={cancelling}
                className="flex-1 py-2.5 rounded-md border border-white/35 bg-black text-white text-xs font-semibold hover:bg-white/10 cursor-pointer"
              >
                No, Keep
              </button>
              <button
                type="button"
                onClick={handleConfirmStoreCancel}
                disabled={cancelling}
                className="flex-1 py-2.5 rounded-md bg-[#f20b18] border border-[#f20b18] text-white font-bold text-xs hover:bg-[#d90915] cursor-pointer"
              >
                {cancelling ? 'Cancelling...' : 'Cancel'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Permanent Remove Order Confirmation Modal (Cancelled Orders Only) */}
      {removeTargetOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-xs">
          <div className="w-full max-w-sm bg-black rounded-lg border border-[#f20b18] p-6 text-white text-center shadow-2xl">
            <div className="w-12 h-12 rounded-full border border-[#f20b18] text-[#f20b18] flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <span className="text-[10px] uppercase font-mono tracking-widest text-[#f20b18] font-bold block mb-1">
              PERMANENT DATA CENTER REMOVAL
            </span>
            <h2 className="font-serif text-xl font-semibold text-white mb-2">
              Remove Order Permanently?
            </h2>
            <p className="text-xs text-white/70 font-sans mb-5 leading-relaxed">
              This will permanently erase cancelled order{' '}
              <strong className="text-white font-mono">
                #{String(removeTargetOrder.orderNumber).replace(/^#/, '')}
              </strong>{' '}
              from your data center.
            </p>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setRemoveTargetOrder(null)}
                disabled={removing}
                className="flex-1 py-2.5 rounded-md border border-white/35 bg-black text-white text-xs font-semibold hover:bg-white/10 cursor-pointer"
              >
                Keep Record
              </button>
              <button
                type="button"
                onClick={handleRemoveCancelledOrder}
                disabled={removing}
                className="flex-1 py-2.5 rounded-md bg-[#f20b18] border border-[#f20b18] text-white font-bold text-xs hover:bg-[#d90915] cursor-pointer"
              >
                {removing ? 'Removing...' : 'Remove Order'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
