'use client';

import React, { useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { X, Plus, Minus, Trash2, ArrowRight, ShoppingBag, Sparkles } from 'lucide-react';
import { useCart, getUnitPriceBySlug } from '@/context/CartContext';

export const CartDrawer: React.FC = () => {
  const {
    items,
    cartCount,
    isCartDrawerOpen,
    closeCartDrawer,
    updateQuantity,
    removeFromCart,
    breakdown,
  } = useCart();

  useEffect(() => {
    if (!isCartDrawerOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeCartDrawer();
    };
    window.addEventListener('keydown', onKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [isCartDrawerOpen, closeCartDrawer]);

  if (!isCartDrawerOpen) return null;

  const freeShippingTarget = breakdown.freeShippingThreshold || 999;
  const remainingForFree = Math.max(0, freeShippingTarget - breakdown.subtotal);
  const progressPct = Math.min(100, Math.round((breakdown.subtotal / freeShippingTarget) * 100));

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Maison Shopping Bag"
      className="fixed inset-0 z-50 flex justify-end"
    >
      {/* Frosted Backdrop */}
      <div
        className="fixed inset-0 bg-black/45 backdrop-blur-xs transition-opacity duration-300"
        onClick={closeCartDrawer}
        aria-hidden="true"
      />

      {/* Slide-Over Architectural Drawer */}
      <aside className="relative w-full max-w-md bg-[#FAF8F3] text-[#08090B] h-full shadow-2xl border-l border-[#08090B]/15 flex flex-col z-10">
        {/* Drawer Header */}
        <div className="px-6 py-5 bg-white border-b border-[#08090B]/10 flex items-center justify-between">
          <div>
            <span className="text-[9px] font-sans uppercase tracking-[0.28em] text-neutral-400 block">
              UNSULID® MAISON
            </span>
              <h2 className="font-serif text-xl sm:text-2xl text-neutral-950 font-normal tracking-tight">
              Your Bag ({cartCount} {cartCount === 1 ? 'bottle' : 'bottles'})
            </h2>
          </div>

          <button
            type="button"
            onClick={closeCartDrawer}
            aria-label="Close shopping bag"
            className="w-9 h-9 border border-neutral-200 bg-white flex items-center justify-center text-neutral-600 hover:text-black hover:border-black transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Complimentary Courier Progress Bar */}
        <div className="px-6 py-3.5 bg-white border-b border-neutral-150">
          <div className="flex items-center justify-between text-[10px] font-sans uppercase tracking-[0.18em] text-neutral-600 mb-2">
            <span>
              {remainingForFree === 0
                ? 'Complimentary Express Courier Unlocked'
                : `Add ₹${remainingForFree.toLocaleString('en-IN')} for Complimentary Courier`}
            </span>
            <span className="font-semibold text-neutral-900">{progressPct}%</span>
          </div>
          <div className="w-full h-[2px] bg-neutral-200 overflow-hidden">
            <div
              className="h-full bg-neutral-950 transition-all duration-500"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* Items List */}
        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-5">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <div className="w-14 h-14 border border-neutral-200 bg-white flex items-center justify-center mb-5">
                <ShoppingBag className="w-5 h-5 text-neutral-400 stroke-[1.5]" />
              </div>
              <h3 className="font-serif text-2xl text-neutral-900 font-normal mb-2">
                Your Bag is Empty
              </h3>
              <p className="font-sans text-xs text-neutral-500 max-w-xs leading-relaxed mb-7">
                Discover our Eau de Parfum collection — HIGH CLASS for daytime poise and BLACK for evening presence.
              </p>
              <Link
                href="/shop"
                onClick={closeCartDrawer}
                className="inline-flex items-center gap-2 px-7 py-3.5 bg-neutral-950 text-white font-sans text-[11px] uppercase tracking-[0.2em] font-medium hover:bg-neutral-800 transition-colors"
              >
                <span>Explore Creations</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          ) : (
            items.map((item) => {
              const unitPrice = getUnitPriceBySlug(item.slug);
              return (
                <div
                  key={item.id}
                  className="flex gap-4 p-4 bg-white border border-neutral-200/80"
                >
                  <Link
                    href={`/product/${item.slug}`}
                    onClick={closeCartDrawer}
                    className="relative w-20 h-24 bg-[#F7F7F6] shrink-0 overflow-hidden border border-neutral-150"
                  >
                    <Image
                      src={item.image}
                      alt={item.name}
                      fill
                      className="object-cover"
                    />
                  </Link>

                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-[9px] font-sans uppercase tracking-[0.2em] text-neutral-400 block">
                          {item.size}
                        </span>
                        <Link
                          href={`/product/${item.slug}`}
                          onClick={closeCartDrawer}
                          className="font-serif text-lg text-neutral-950 hover:underline leading-tight block"
                        >
                          {item.name}
                        </Link>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeFromCart(item.id)}
                        aria-label={`Remove ${item.name}`}
                        className="text-neutral-400 hover:text-black transition-colors p-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="flex items-center justify-between pt-3 mt-2 border-t border-neutral-100">
                      {/* Minimal Qty Control */}
                      <div className="inline-flex items-center border border-neutral-200 bg-white">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          aria-label="Decrease quantity"
                          className="w-7 h-7 flex items-center justify-center text-neutral-600 hover:text-black hover:bg-neutral-50 transition-colors"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="px-3 text-xs font-sans font-medium text-neutral-900">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          aria-label="Increase quantity"
                          className="w-7 h-7 flex items-center justify-center text-neutral-600 hover:text-black hover:bg-neutral-50 transition-colors"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      <span className="font-serif text-base text-neutral-950 font-normal">
                        ₹{(unitPrice * item.quantity).toLocaleString('en-IN')}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer Totals & Checkout CTA */}
        {items.length > 0 && (
          <div className="p-6 bg-white border-t border-neutral-200 space-y-4">
            {(breakdown.duetPairs || 0) > 0 && (breakdown.duetDiscount || 0) > 0 ? (
              <div className="flex items-center justify-between text-[11px] font-sans text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-2">
                <span className="font-medium">
                  The Inaugural Duet ({breakdown.duetPairs} pair • ₹2,599/pair)
                </span>
                <span className="font-semibold">
                  -₹{breakdown.duetDiscount?.toLocaleString('en-IN')}
                </span>
              </div>
            ) : (
              <div className="flex items-center gap-2 text-[10px] font-sans uppercase tracking-[0.18em] text-neutral-500">
                <Sparkles className="w-3.5 h-3.5 text-neutral-400" />
                <span>Pair HIGH CLASS + BLACK for ₹2,599 Duet pricing</span>
              </div>
            )}

            <div className="flex items-baseline justify-between pt-2 border-t border-neutral-100">
              <span className="text-xs font-sans uppercase tracking-[0.18em] text-neutral-500">
                Estimated Subtotal
              </span>
              <span className="font-serif text-2xl text-neutral-950 font-normal">
                ₹{breakdown.subtotal.toLocaleString('en-IN')}
              </span>
            </div>

            <div className="grid grid-cols-1 gap-2.5">
              <Link
                href="/checkout"
                onClick={closeCartDrawer}
                className="w-full py-3.5 rounded-full bg-[#08090B] text-[#FAF8F3] text-center text-[11px] font-mono uppercase tracking-[0.18em] font-semibold hover:bg-[#17191E] transition-colors flex items-center justify-center gap-2"
              >
                <span className="w-2 h-2 rounded-full bg-[#CDF22B]" />
                <span>Proceed to Checkout</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#CDF22B]" />
              </Link>
              <Link
                href="/cart"
                onClick={closeCartDrawer}
                className="w-full py-3 rounded-full border border-[#08090B]/25 bg-white text-[#08090B] text-center text-[11px] font-mono uppercase tracking-[0.18em] font-semibold hover:border-[#08090B] transition-colors"
              >
                View Full Bag
              </Link>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
};

export default CartDrawer;
