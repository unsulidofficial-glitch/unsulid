'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  CreditCard,
  Banknote,
  ShieldCheck,
  CheckCircle2,
  Lock,
  ArrowRight,
  RefreshCw,
  Truck,
  MapPin,
  AlertCircle,
  Minus,
  Plus,
} from 'lucide-react';
import Container from '@/components/ui/Container';
import { useCart, getUnitPriceBySlug } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { GoogleLogo } from '@/components/auth/GoogleAuthModal';
import { api } from '@/lib/api';

export default function CheckoutClient() {
  const { items, isCartLoaded, cartCount, updateQuantity, clearCart, appliedCoupon, breakdown, refreshBreakdown } =
    useCart();
  const {
    user,
    isAuthenticated,
    isLoading: isAuthLoading,
    openAuthModal,
    signInWithGoogle,
    authError,
    googleConfigured,
  } = useAuth();

  // Address State
  const [savedAddresses, setSavedAddresses] = useState<any[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(null);
  const [useNewAddress, setUseNewAddress] = useState(false);

  const [addressForm, setAddressForm] = useState({
    fullName: '',
    phone: '',
    houseBuilding: '',
    streetLocality: '',
    city: '',
    state: '',
    pinCode: '',
    deliveryInstructions: '',
  });

  // Payment State
  const [paymentMethod, setPaymentMethod] = useState<'PREPAID' | 'COD'>('PREPAID');
  const [razorpayConfigured, setRazorpayConfigured] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);
  const [createdOrder, setCreatedOrder] = useState<any | null>(null);

  useEffect(() => {
    api.payments
      .config()
      .then((res) => {
        const active = Boolean(res?.razorpayConfigured);
        setRazorpayConfigured(active);
        if (!active) {
          setPaymentMethod('COD');
        }
      })
      .catch(() => {
        setRazorpayConfigured(false);
        setPaymentMethod('COD');
      });
  }, []);

  // Fetch saved addresses and prefill checkout form from saved profile
  useEffect(() => {
    if (isAuthenticated) {
      api.addresses
        .list()
        .then((res) => {
          if (res?.addresses && res.addresses.length > 0) {
            setSavedAddresses(res.addresses);
            const def = res.addresses.find((a: any) => a.isDefault) || res.addresses[0];
            setSelectedAddressId(def.id);
            setUseNewAddress(false);
          } else {
            setUseNewAddress(true);
          }
        })
        .catch(() => {
          setUseNewAddress(true);
        });

      if (user) {
        const rawAddr = (user.address || '').trim();
        const commaIdx = rawAddr.indexOf(',');
        const defaultHouse = commaIdx > -1 ? rawAddr.slice(0, commaIdx).trim() : rawAddr;
        const defaultStreet = commaIdx > -1 ? rawAddr.slice(commaIdx + 1).trim() : '';

        setAddressForm((prev) => ({
          ...prev,
          fullName: prev.fullName || user.name || '',
          phone: prev.phone || (user.phone ? user.phone.replace(/^\+91/, '') : ''),
          houseBuilding: prev.houseBuilding || defaultHouse,
          streetLocality: prev.streetLocality || defaultStreet,
          city: prev.city || user.city || '',
          state: prev.state || user.state || '',
          pinCode: prev.pinCode || user.pinCode || '',
        }));
      }
    } else {
      setUseNewAddress(true);
    }
  }, [isAuthenticated, user]);

  // Recalculate totals when payment method changes (adds/removes COD fee)
  useEffect(() => {
    const pin =
      !useNewAddress && selectedAddressId
        ? savedAddresses.find((a) => a.id === selectedAddressId)?.pinCode
        : addressForm.pinCode;

    refreshBreakdown(paymentMethod, pin);
  }, [paymentMethod, selectedAddressId, useNewAddress, addressForm.pinCode, refreshBreakdown, savedAddresses]);

  const loadRazorpayCheckoutScript = (): Promise<boolean> => {
    return new Promise((resolve) => {
      if (typeof window === 'undefined') return resolve(false);
      if ((window as any).Razorpay) return resolve(true);
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.async = true;
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  if (!isCartLoaded || isAuthLoading) {
    return (
      <div className="py-24 bg-[#FAF8F3] text-[#08090B] min-h-[70vh] flex items-center justify-center">
        <div className="text-center space-y-3">
          <RefreshCw className="w-7 h-7 animate-spin mx-auto text-[#08090B]" />
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#08090B]/70">
            Loading Secure Checkout...
          </p>
        </div>
      </div>
    );
  }

  if (items.length === 0 && !isSuccess) {
    return (
      <div className="py-20 bg-[#FAF8F3] text-[#08090B] min-h-[65vh] flex items-center">
        <Container className="text-center max-w-md mx-auto">
          <div className="w-16 h-16 rounded-full bg-[#08090B] text-[#CDF22B] flex items-center justify-center mx-auto mb-5">
            <Lock className="w-7 h-7" />
          </div>
          <h1 className="font-serif text-3xl text-[#08090B] font-semibold mb-3">
            No Items to Checkout
          </h1>
          <p className="font-sans text-sm text-[#08090B]/65 mb-6">
            Please add our luxury fragrances to your shopping bag before proceeding.
          </p>
          <Link
            href="/shop"
            className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#08090B] text-[#FAF8F3] font-mono text-xs uppercase tracking-[0.18em] font-semibold hover:bg-[#181A20]"
          >
            <span>Explore The Collection</span>
            <ArrowRight className="w-4 h-4 text-[#CDF22B]" />
          </Link>
        </Container>
      </div>
    );
  }

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!isAuthenticated) {
      openAuthModal('/checkout');
      return;
    }

    let addressPayload: any = {};
    if (!useNewAddress && selectedAddressId) {
      addressPayload = { addressId: selectedAddressId };
    } else {
      if (
        !addressForm.fullName.trim() ||
        !addressForm.phone.trim() ||
        !addressForm.houseBuilding.trim() ||
        !addressForm.streetLocality.trim() ||
        !addressForm.city.trim() ||
        !addressForm.state.trim() ||
        !addressForm.pinCode.trim()
      ) {
        setError('Please fill in all required delivery address fields.');
        return;
      }

      if (!/^[1-9][0-9]{5}$/.test(addressForm.pinCode.trim())) {
        setError('Please enter a valid 6-digit Indian PIN code.');
        return;
      }

      addressPayload = {
        address: {
          fullName: addressForm.fullName.trim(),
          phone: addressForm.phone.trim(),
          houseBuilding: addressForm.houseBuilding.trim(),
          streetLocality: addressForm.streetLocality.trim(),
          city: addressForm.city.trim(),
          state: addressForm.state.trim(),
          pinCode: addressForm.pinCode.trim(),
          deliveryInstructions: addressForm.deliveryInstructions.trim() || undefined,
        },
      };
    }

    try {
      setLoading(true);

      const orderRes = await api.orders.create({
        ...addressPayload,
        paymentMethod,
        couponCode: appliedCoupon || undefined,
        items: items.map((i) => ({ productId: i.slug, quantity: i.quantity })),
      });

      if (!orderRes?.order) {
        throw new Error('Failed to create order. Please try again.');
      }

      const order = orderRes.order;

      if (paymentMethod === 'PREPAID') {
        const rzp = orderRes.razorpay;
        if (!rzp?.id || !rzp?.keyId || rzp?.isSandbox) {
          await api.orders.abandon(order.id).catch(() => {});
          throw new Error(
            'Online Razorpay payment gateway is not active yet. Please select Cash on Delivery (COD).'
          );
        }

        const scriptReady = await loadRazorpayCheckoutScript();
        if (!scriptReady || !(window as any).Razorpay) {
          await api.orders.abandon(order.id).catch(() => {});
          throw new Error(
            'Could not load Razorpay checkout window. Please check your internet connection and retry.'
          );
        }

        const rzpInstance = new (window as any).Razorpay({
          key: rzp.keyId,
          amount: rzp.amount,
          currency: rzp.currency || 'INR',
          name: 'UNSULID® Fine Fragrances',
          description: `Order #${String(order.orderNumber).replace(/^#/, '')}`,
          order_id: rzp.id,
          prefill: {
            name: addressForm.fullName.trim() || user?.name || undefined,
            email: user?.email || undefined,
            contact: addressForm.phone.trim() || user?.phone || undefined,
          },
          theme: {
            color: '#08090B',
          },
          handler: async (response: any) => {
            try {
              const verifyRes = await api.payments.verifyRazorpay({
                orderId: order.id,
                razorpayOrderId: response.razorpay_order_id,
                razorpayPaymentId: response.razorpay_payment_id,
                razorpaySignature: response.razorpay_signature,
              });
              if (verifyRes?.success) {
                clearCart();
                setCreatedOrder({ ...order, paymentStatus: 'PAID', orderStatus: 'PENDING' });
                setIsSuccess(true);
              } else {
                setError('Payment could not be verified. Please contact support.');
              }
            } catch (verifyErr: any) {
              setError(verifyErr?.message || 'Payment verification failed.');
            } finally {
              setLoading(false);
            }
          },
          modal: {
            ondismiss: async () => {
              await api.orders.abandon(order.id).catch(() => {});
              setError('Razorpay payment cancelled before completion. Your order was not placed.');
              setLoading(false);
            },
          },
        });

        rzpInstance.on('payment.failed', async (failEvent: any) => {
          await api.orders.abandon(order.id).catch(() => {});
          setError(
            failEvent?.error?.description ||
              'Payment declined inside Razorpay. Please retry or use Cash on Delivery.'
          );
          setLoading(false);
        });

        rzpInstance.open();
        return;
      } else {
        clearCart();
        setCreatedOrder(order);
        setIsSuccess(true);
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred during checkout.');
      setLoading(false);
    } finally {
      if (paymentMethod !== 'PREPAID') {
        setLoading(false);
      }
    }
  };

  // SUCCESS CONFIRMATION VIEW
  if (isSuccess && createdOrder) {
    return (
      <div className="py-16 lg:py-24 bg-[#FAF8F3] min-h-screen text-[#08090B]">
        <Container className="max-w-2xl mx-auto">
          <div className="bg-white rounded-3xl p-8 sm:p-12 border border-[#08090B]/15 shadow-2xl text-center">
            <div className="w-20 h-20 rounded-full bg-[#CDF22B] text-[#08090B] flex items-center justify-center mx-auto mb-6">
              <CheckCircle2 className="w-10 h-10 stroke-[1.75]" />
            </div>

            <span className="text-xs uppercase font-mono tracking-[0.25em] text-[#08090B]/60 font-semibold block mb-2">
              UNSULID® ORDER CONFIRMED
            </span>
            <h1 className="font-serif text-3xl sm:text-4xl text-[#08090B] font-semibold mb-2">
              Thank You for Your Order
            </h1>
            <p className="font-mono text-sm font-bold text-[#08090B] mb-6">
              Order Reference: #{String(createdOrder.orderNumber).replace(/^#/, '')}
            </p>

            <div className="p-5 rounded-2xl bg-[#FAF8F3] border border-[#08090B]/12 text-left text-xs font-sans text-[#08090B]/70 mb-8 space-y-2">
              <div className="flex justify-between">
                <span>Payment Method:</span>
                <strong className="text-[#08090B] uppercase">{createdOrder.paymentMethod}</strong>
              </div>
              <div className="flex justify-between">
                <span>Payment Status:</span>
                <strong className="text-emerald-700">{createdOrder.paymentStatus}</strong>
              </div>
              <div className="flex justify-between">
                <span>Total Amount:</span>
                <strong className="text-[#08090B] font-serif text-base">
                  ₹{createdOrder.grandTotal?.toLocaleString('en-IN')}
                </strong>
              </div>
              <div className="flex justify-between">
                <span>Dispatch Origin:</span>
                <strong className="text-[#08090B]">UNSULID Surat Fragrance Facility</strong>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link
                href={`/account/orders/${createdOrder.id}`}
                className="px-8 py-3.5 rounded-full bg-[#08090B] text-[#FAF8F3] font-mono text-xs uppercase tracking-[0.16em] font-semibold hover:bg-[#17191E] transition-colors inline-flex items-center justify-center gap-2"
              >
                <span className="w-2 h-2 rounded-full bg-[#CDF22B]" />
                <span>View Order &amp; Tracking</span>
              </Link>
              <Link
                href="/shop"
                className="px-8 py-3.5 rounded-full border border-[#08090B]/25 text-[#08090B] font-mono text-xs uppercase tracking-[0.16em] font-semibold hover:border-[#08090B] transition-colors"
              >
                Continue Shopping
              </Link>
            </div>
          </div>
        </Container>
      </div>
    );
  }

  return (
    <div className="py-10 lg:py-16 bg-[#FAF8F3] min-h-screen text-[#08090B]">
      <Container>
        {/* Page Heading */}
        <div className="mb-8 border-b border-[#08090B]/10 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-2 text-xs uppercase font-mono tracking-[0.25em] text-[#08090B]/60 font-semibold mb-1">
              <span className="w-2 h-2 rounded-full bg-[#CDF22B]" />
              <span>SECURE CHECKOUT</span>
            </span>
            <h1 className="font-serif text-3xl sm:text-4xl text-[#08090B] font-semibold">
              Finalize Your Order
            </h1>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-[#08090B]/60 font-mono">
            <Lock className="w-3.5 h-3.5 text-[#08090B]" />
            <span>256-Bit SSL Encrypted</span>
          </div>
        </div>

        {/* DIRECT CHECKOUT LOGIN GATE when user clicks Buy Now without logging in */}
        {!isAuthenticated ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-7 p-7 sm:p-10 rounded-3xl bg-[#08090B] text-[#FAF8F3] border border-[#08090B] shadow-2xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#CDF22B] text-[#08090B] text-[10px] font-mono font-bold uppercase tracking-wider mb-5">
                STEP 1 OF 2 • QUICK SIGN IN
              </div>

              <h2 className="font-serif text-3xl text-white font-semibold mb-2">
                Sign In to Complete Checkout
              </h2>
              <p className="font-sans text-xs sm:text-sm text-white/70 leading-relaxed mb-7 max-w-lg">
                {googleConfigured === false || authError
                  ? authError || 'Google Sign-In is temporarily unavailable. Please try again shortly.'
                  : 'Sign in in 1 tap with Google to automatically unlock your delivery addresses, live order tracking, and immediate checkout right here.'}
              </p>

              <button
                type="button"
                disabled={googleConfigured === false}
                onClick={() => signInWithGoogle('/checkout')}
                className="w-full sm:w-auto px-8 py-4 rounded-full bg-[#CDF22B] text-[#08090B] font-mono text-xs uppercase tracking-[0.16em] font-bold hover:bg-[#d9f756] transition-all inline-flex items-center justify-center gap-3 disabled:opacity-50 cursor-pointer shadow-lg"
              >
                <GoogleLogo className="w-4 h-4 shrink-0" />
                <span>Continue with Google to Checkout</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <div className="mt-6 pt-5 border-t border-white/10 flex flex-wrap items-center gap-4 text-[11px] font-mono text-white/50">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#CDF22B]" />
                  Encrypted Session
                </span>
                <span>• Instant return to Checkout after login</span>
              </div>
            </div>

            {/* Right Preview of Selected Product */}
            <div className="lg:col-span-5 p-6 rounded-3xl bg-white border border-[#08090B]/15 shadow-sm">
              <h3 className="font-serif text-xl text-[#08090B] font-semibold mb-4 pb-3 border-b border-[#08090B]/10">
                Your Selection ({cartCount} {cartCount === 1 ? 'bottle' : 'bottles'})
              </h3>
              <div className="space-y-3 mb-5">
                {items.map((item) => {
                  const price = getUnitPriceBySlug(item.slug);
                  return (
                    <div key={item.id} className="flex items-center justify-between text-xs font-sans">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="relative w-12 h-14 rounded-lg bg-[#FAF8F3] overflow-hidden shrink-0 border border-[#08090B]/10">
                          <Image
                            src={item.image || '/images/products/high-class-quiet-luxury.jpg'}
                            alt={item.name}
                            fill
                            sizes="48px"
                            className="object-cover"
                          />
                        </div>
                        <div className="min-w-0">
                          <span className="font-semibold text-[#08090B] block truncate">{item.name}</span>
                          <span className="text-[#08090B]/55 block">₹{price.toLocaleString('en-IN')} each</span>
                          <div className="mt-1.5 inline-flex items-center gap-1.5 rounded-full border border-[#08090B]/20 bg-[#FAF8F3] px-2 py-0.5">
                            <button
                              type="button"
                              aria-label={`Decrease quantity for ${item.name}`}
                              disabled={item.quantity <= 1}
                              onClick={() => updateQuantity(item.id, Math.max(1, item.quantity - 1))}
                              className="p-0.5 text-[#08090B] disabled:opacity-30 cursor-pointer"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="font-mono font-bold text-[#08090B] min-w-[16px] text-center">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              aria-label={`Increase quantity for ${item.name}`}
                              onClick={() => updateQuantity(item.id, item.quantity + 1)}
                              className="p-0.5 text-[#08090B] cursor-pointer"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      </div>
                      <span className="font-semibold text-[#08090B] shrink-0">
                        ₹{(price * item.quantity).toLocaleString('en-IN')}
                      </span>
                    </div>
                  );
                })}
                {(breakdown.duetPairs || 0) > 0 && (breakdown.duetDiscount || 0) > 0 && (
                  <div className="pt-2 border-t border-[#08090B]/10 flex justify-between text-xs font-sans text-emerald-700 font-medium">
                    <span>The Inaugural Duet Bundle ({breakdown.duetPairs} pair)</span>
                    <span>-₹{breakdown.duetDiscount?.toLocaleString('en-IN')}</span>
                  </div>
                )}
              </div>
              <div className="pt-3 border-t border-[#08090B]/10 flex justify-between items-baseline">
                <span className="font-serif text-base font-semibold text-[#08090B]">Total Payable</span>
                <span className="font-serif text-2xl font-bold text-[#08090B]">
                  ₹{breakdown.grandTotal.toLocaleString('en-IN')}
                </span>
              </div>
            </div>
          </div>
        ) : (
          <>
            {/* Global Error Banner */}
            {error && (
              <div className="mb-8 p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs font-sans flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handlePlaceOrder}>
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
                {/* Left 7 Columns: Delivery Address & Payment Method (Classic Structure, New Theme) */}
                <div className="lg:col-span-7 space-y-8">
                  {/* Section 1: Delivery Address */}
                  <div className="p-6 rounded-3xl bg-white border border-[#08090B]/12 shadow-sm">
                    <div className="flex items-center justify-between mb-4 pb-3 border-b border-[#08090B]/10">
                      <h2 className="font-serif text-xl text-[#08090B] font-semibold flex items-center gap-2">
                        <MapPin className="w-5 h-5 text-[#08090B]" />
                        Delivery Address
                      </h2>
                      {savedAddresses.length > 0 && (
                        <button
                          type="button"
                          onClick={() => setUseNewAddress(!useNewAddress)}
                          className="text-xs font-mono font-semibold text-[#08090B] underline underline-offset-4"
                        >
                          {useNewAddress ? 'Use Saved Address' : '+ Add New Address'}
                        </button>
                      )}
                    </div>

                    {!useNewAddress && savedAddresses.length > 0 ? (
                      <div className="space-y-3">
                        {savedAddresses.map((addr) => (
                          <label
                            key={addr.id}
                            className={`block p-4 rounded-2xl border transition-all cursor-pointer ${
                              selectedAddressId === addr.id
                                ? 'border-[#08090B] bg-[#FAF8F3] shadow-sm'
                                : 'border-[#08090B]/15 hover:border-[#08090B]/50'
                            }`}
                          >
                            <div className="flex items-start gap-3">
                              <input
                                type="radio"
                                name="savedAddress"
                                checked={selectedAddressId === addr.id}
                                onChange={() => setSelectedAddressId(addr.id)}
                                className="mt-1 accent-[#08090B]"
                              />
                              <div className="text-xs font-sans text-[#08090B]/70 space-y-0.5">
                                <div className="flex items-center gap-2">
                                  <strong className="text-[#08090B] text-sm font-semibold">
                                    {addr.fullName}
                                  </strong>
                                  <span className="font-mono text-[11px] text-[#08090B]/75">
                                    +91 {addr.phone}
                                  </span>
                                  {addr.isDefault && (
                                    <span className="px-2 py-0.5 rounded-full text-[9px] bg-[#CDF22B] text-[#08090B] font-mono font-bold">
                                      DEFAULT
                                    </span>
                                  )}
                                </div>
                                <p className="text-[#08090B]">
                                  {addr.houseBuilding}, {addr.streetLocality}
                                </p>
                                <p>
                                  {addr.city}, {addr.state} — <strong>{addr.pinCode}</strong>
                                </p>
                              </div>
                            </div>
                          </label>
                        ))}
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-sans">
                        <div className="sm:col-span-2">
                          <label className="block font-medium text-[#08090B] mb-1">Full Name *</label>
                          <input
                            type="text"
                            required
                            value={addressForm.fullName}
                            onChange={(e) =>
                              setAddressForm({ ...addressForm, fullName: e.target.value })
                            }
                            placeholder="e.g. Rajesh Sharma"
                            className="w-full bg-[#FAF8F3] border border-[#08090B]/20 rounded-xl px-3.5 py-2.5 text-sm text-[#08090B] focus:outline-none focus:border-[#08090B]"
                          />
                        </div>

                        <div>
                          <label className="block font-medium text-[#08090B] mb-1">
                            Mobile Number *
                          </label>
                          <div className="relative flex items-center">
                            <span className="absolute left-3 text-[#08090B] font-bold">+91</span>
                            <input
                              type="tel"
                              required
                              maxLength={10}
                              value={addressForm.phone}
                              onChange={(e) =>
                                setAddressForm({
                                  ...addressForm,
                                  phone: e.target.value.replace(/\D/g, ''),
                                })
                              }
                              placeholder="98765 43210"
                              className="w-full bg-[#FAF8F3] border border-[#08090B]/20 rounded-xl py-2.5 pl-12 pr-3 text-sm text-[#08090B] focus:outline-none focus:border-[#08090B]"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block font-medium text-[#08090B] mb-1">PIN Code *</label>
                          <input
                            type="text"
                            required
                            maxLength={6}
                            value={addressForm.pinCode}
                            onChange={(e) =>
                              setAddressForm({
                                ...addressForm,
                                pinCode: e.target.value.replace(/\D/g, ''),
                              })
                            }
                            placeholder="6-digit PIN (e.g. 395007)"
                            className="w-full bg-[#FAF8F3] border border-[#08090B]/20 rounded-xl px-3.5 py-2.5 text-sm text-[#08090B] focus:outline-none focus:border-[#08090B]"
                          />
                        </div>

                        <div className="sm:col-span-2">
                          <label className="block font-medium text-[#08090B] mb-1">
                            Flat, House no., Building, Apartment *
                          </label>
                          <input
                            type="text"
                            required
                            value={addressForm.houseBuilding}
                            onChange={(e) =>
                              setAddressForm({ ...addressForm, houseBuilding: e.target.value })
                            }
                            placeholder="e.g. Penthouse 402, Royal Residency"
                            className="w-full bg-[#FAF8F3] border border-[#08090B]/20 rounded-xl px-3.5 py-2.5 text-sm text-[#08090B] focus:outline-none focus:border-[#08090B]"
                          />
                        </div>

                        <div className="sm:col-span-2">
                          <label className="block font-medium text-[#08090B] mb-1">
                            Area, Street, Sector, Village *
                          </label>
                          <input
                            type="text"
                            required
                            value={addressForm.streetLocality}
                            onChange={(e) =>
                              setAddressForm({ ...addressForm, streetLocality: e.target.value })
                            }
                            placeholder="e.g. Dumas Road, Vesu"
                            className="w-full bg-[#FAF8F3] border border-[#08090B]/20 rounded-xl px-3.5 py-2.5 text-sm text-[#08090B] focus:outline-none focus:border-[#08090B]"
                          />
                        </div>

                        <div>
                          <label className="block font-medium text-[#08090B] mb-1">City / Town *</label>
                          <input
                            type="text"
                            required
                            value={addressForm.city}
                            onChange={(e) =>
                              setAddressForm({ ...addressForm, city: e.target.value })
                            }
                            placeholder="e.g. Surat"
                            className="w-full bg-[#FAF8F3] border border-[#08090B]/20 rounded-xl px-3.5 py-2.5 text-sm text-[#08090B] focus:outline-none focus:border-[#08090B]"
                          />
                        </div>

                        <div>
                          <label className="block font-medium text-[#08090B] mb-1">State *</label>
                          <input
                            type="text"
                            required
                            value={addressForm.state}
                            onChange={(e) =>
                              setAddressForm({ ...addressForm, state: e.target.value })
                            }
                            placeholder="e.g. Gujarat"
                            className="w-full bg-[#FAF8F3] border border-[#08090B]/20 rounded-xl px-3.5 py-2.5 text-sm text-[#08090B] focus:outline-none focus:border-[#08090B]"
                          />
                        </div>

                        <div className="sm:col-span-2">
                          <label className="block font-medium text-[#08090B] mb-1">
                            Delivery Instructions (Optional)
                          </label>
                          <input
                            type="text"
                            value={addressForm.deliveryInstructions}
                            onChange={(e) =>
                              setAddressForm({
                                ...addressForm,
                                deliveryInstructions: e.target.value,
                              })
                            }
                            placeholder="e.g. Call before delivery / Leave with concierge"
                            className="w-full bg-[#FAF8F3] border border-[#08090B]/20 rounded-xl px-3.5 py-2.5 text-sm text-[#08090B] focus:outline-none focus:border-[#08090B]"
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Section 2: Payment Method Selection */}
                  <div className="p-6 rounded-3xl bg-white border border-[#08090B]/12 shadow-sm">
                    <h2 className="font-serif text-xl text-[#08090B] font-semibold mb-4 pb-3 border-b border-[#08090B]/10">
                      Select Payment Method
                    </h2>

                    <div className="space-y-3">
                      {/* Option 1: Prepaid (Razorpay) */}
                      <label
                        className={`block p-4 rounded-2xl border transition-all ${
                          razorpayConfigured === false
                            ? 'opacity-65 cursor-not-allowed border-[#08090B]/15 bg-[#FAF8F3]/60'
                            : paymentMethod === 'PREPAID'
                            ? 'border-[#08090B] bg-[#FAF8F3] shadow-sm cursor-pointer'
                            : 'border-[#08090B]/15 hover:border-[#08090B]/50 cursor-pointer'
                        }`}
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex items-start gap-3">
                            <input
                              type="radio"
                              name="paymentMethod"
                              value="PREPAID"
                              disabled={razorpayConfigured === false}
                              checked={paymentMethod === 'PREPAID'}
                              onChange={() => setPaymentMethod('PREPAID')}
                              className="mt-1 accent-[#08090B]"
                            />
                            <div>
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="font-sans font-semibold text-sm text-[#08090B]">
                                  Prepaid (UPI, Cards, Net Banking)
                                </span>
                                <span className="px-2 py-0.5 rounded-full text-[9px] bg-[#CDF22B] text-[#08090B] font-mono font-bold uppercase">
                                  {razorpayConfigured === false ? 'GATEWAY SETUP PENDING' : 'RAZORPAY SECURE'}
                                </span>
                              </div>
                              <p className="text-xs text-[#08090B]/60 font-sans mt-0.5">
                                {razorpayConfigured === false
                                  ? 'Online Razorpay checkout activates once merchant keys are configured — use COD below.'
                                  : 'Opens official Razorpay UPI / Card checkout • Zero COD fees'}
                              </p>
                            </div>
                          </div>
                          <CreditCard className="w-5 h-5 text-[#08090B] shrink-0" />
                        </div>
                      </label>

                      {/* Option 2: Cash on Delivery (COD) */}
                      <label
                        className={`block p-4 rounded-2xl border transition-all cursor-pointer ${
                          paymentMethod === 'COD'
                            ? 'border-[#08090B] bg-[#FAF8F3] shadow-sm'
                            : 'border-[#08090B]/15 hover:border-[#08090B]/50'
                        }`}
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex items-start gap-3">
                            <input
                              type="radio"
                              name="paymentMethod"
                              value="COD"
                              checked={paymentMethod === 'COD'}
                              onChange={() => setPaymentMethod('COD')}
                              className="mt-1 accent-[#08090B]"
                            />
                            <div>
                              <span className="font-sans font-semibold text-sm text-[#08090B]">
                                Cash on Delivery (COD)
                              </span>
                              <p className="text-xs text-[#08090B]/60 font-sans mt-0.5">
                                Pay upon delivery at your doorstep • ₹{breakdown.codFee} handling fee applies
                              </p>
                            </div>
                          </div>
                          <Banknote className="w-5 h-5 text-[#08090B]/60 shrink-0" />
                        </div>
                      </label>
                    </div>
                  </div>
                </div>

                {/* Right 5 Columns: Order Summary */}
                <div className="lg:col-span-5 space-y-6">
                  <div className="p-6 rounded-3xl bg-white border border-[#08090B]/15 shadow-sm sticky top-24">
                    <h2 className="font-serif text-xl text-[#08090B] font-semibold mb-4 pb-3 border-b border-[#08090B]/10">
                      Order Summary ({cartCount} {cartCount === 1 ? 'bottle' : 'bottles'})
                    </h2>

                    <div className="space-y-3 mb-6 max-h-60 overflow-y-auto pr-1">
                      {items.map((item) => {
                        const price = getUnitPriceBySlug(item.slug);
                        return (
                          <div key={item.id} className="flex items-center justify-between text-xs font-sans">
                            <div className="flex items-center gap-3 min-w-0">
                              <div className="relative w-12 h-14 rounded-lg bg-[#FAF8F3] overflow-hidden shrink-0 border border-[#08090B]/10">
                                <Image
                                  src={item.image || '/images/products/high-class-quiet-luxury.jpg'}
                                  alt={item.name}
                                  fill
                                  sizes="48px"
                                  className="object-cover"
                                />
                              </div>
                              <div className="min-w-0">
                                <span className="font-semibold text-[#08090B] block truncate">
                                  {item.name}
                                </span>
                                <span className="text-[#08090B]/55 block">
                                  ₹{price.toLocaleString('en-IN')} each
                                </span>
                                <div className="mt-1.5 inline-flex items-center gap-1.5 rounded-full border border-[#08090B]/20 bg-[#FAF8F3] px-2 py-0.5">
                                  <button
                                    type="button"
                                    aria-label={`Decrease quantity for ${item.name}`}
                                    disabled={item.quantity <= 1}
                                    onClick={() => updateQuantity(item.id, Math.max(1, item.quantity - 1))}
                                    className="p-0.5 text-[#08090B] disabled:opacity-30 cursor-pointer"
                                  >
                                    <Minus className="w-3 h-3" />
                                  </button>
                                  <span className="font-mono font-bold text-[#08090B] min-w-[16px] text-center">
                                    {item.quantity}
                                  </span>
                                  <button
                                    type="button"
                                    aria-label={`Increase quantity for ${item.name}`}
                                    onClick={() => updateQuantity(item.id, item.quantity + 1)}
                                    className="p-0.5 text-[#08090B] cursor-pointer"
                                  >
                                    <Plus className="w-3 h-3" />
                                  </button>
                                </div>
                              </div>
                            </div>
                            <span className="font-semibold text-[#08090B] shrink-0">
                              ₹{(price * item.quantity).toLocaleString('en-IN')}
                            </span>
                          </div>
                        );
                      })}
                    </div>

                    <div className="space-y-2.5 text-xs font-sans text-[#08090B]/70 border-t border-[#08090B]/10 pt-4">
                      {(breakdown.duetDiscount || 0) > 0 && breakdown.rawSubtotal && (
                        <>
                          <div className="flex justify-between">
                            <span>Bottles Total ({cartCount} bottles)</span>
                            <span>₹{breakdown.rawSubtotal.toLocaleString('en-IN')}</span>
                          </div>
                          <div className="flex justify-between text-emerald-700 font-medium">
                            <span>The Inaugural Duet Savings ({breakdown.duetPairs} pair)</span>
                            <span>-₹{breakdown.duetDiscount?.toLocaleString('en-IN')}</span>
                          </div>
                        </>
                      )}

                      <div className="flex justify-between">
                        <span>Subtotal</span>
                        <span className="font-semibold text-[#08090B]">
                          ₹{breakdown.subtotal.toLocaleString('en-IN')}
                        </span>
                      </div>

                      {breakdown.discountTotal > 0 && (
                        <div className="flex justify-between text-emerald-700 font-medium">
                          <span>Promo Savings ({appliedCoupon})</span>
                          <span>-₹{breakdown.discountTotal.toLocaleString('en-IN')}</span>
                        </div>
                      )}

                      <div className="flex justify-between">
                        <span>Shipping</span>
                        <span className="font-semibold text-[#08090B]">
                          {breakdown.shippingFee === 0 ? (
                            <span className="text-emerald-700">COMPLIMENTARY</span>
                          ) : (
                            `₹${breakdown.shippingFee}`
                          )}
                        </span>
                      </div>

                      {paymentMethod === 'COD' && (
                        <div className="flex justify-between text-[#08090B] font-medium">
                          <span>COD Handling Fee</span>
                          <span>+₹{breakdown.codFee}</span>
                        </div>
                      )}

                      <div className="pt-3 border-t border-[#08090B]/10 flex justify-between items-baseline">
                        <span className="font-serif text-base font-semibold text-[#08090B]">
                          Total Payable
                        </span>
                        <span className="font-serif text-2xl font-bold text-[#08090B]">
                          ₹{breakdown.grandTotal.toLocaleString('en-IN')}
                        </span>
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={loading}
                      className="mt-6 w-full py-4 rounded-full bg-[#08090B] text-[#FAF8F3] font-mono uppercase tracking-[0.14em] font-semibold text-xs hover:bg-[#17191E] transition-all flex items-center justify-center gap-2.5 shadow-lg disabled:opacity-50 cursor-pointer"
                    >
                      {loading ? (
                        <RefreshCw className="w-4 h-4 animate-spin text-[#CDF22B]" />
                      ) : (
                        <>
                          <span className="w-2 h-2 rounded-full bg-[#CDF22B]" />
                          <span>
                            {paymentMethod === 'PREPAID'
                              ? `Pay ₹${breakdown.grandTotal.toLocaleString('en-IN')} via Razorpay`
                              : `Confirm Order (₹${breakdown.grandTotal.toLocaleString('en-IN')} COD)`}
                          </span>
                          <ArrowRight className="w-4 h-4 text-[#CDF22B]" />
                        </>
                      )}
                    </button>

                    <div className="mt-4 flex items-center justify-center gap-2 text-[11px] font-sans text-[#08090B]/55">
                      <Truck className="w-4 h-4 text-[#08090B]" />
                      <span>Dispatched via Express Courier from Surat Factory</span>
                    </div>
                  </div>
                </div>
              </div>
            </form>
          </>
        )}
      </Container>
    </div>
  );
}
