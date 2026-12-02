'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Check, X, ArrowRight } from 'lucide-react';
import { useCart } from '@/context/CartContext';

export const CartToast: React.FC = () => {
  const { lastAddedItem, dismissToast, isCartDrawerOpen, openCartDrawer } = useCart();

  if (!lastAddedItem || isCartDrawerOpen) return null;

  return (
    <aside
      aria-live="polite"
      aria-label="Item added to bag notification"
      className="fixed bottom-20 md:bottom-8 right-4 md:right-8 z-50 max-w-sm w-full bg-white text-neutral-950 border border-neutral-200 shadow-[0_20px_50px_rgba(0,0,0,0.12)] p-4 animate-in slide-in-from-bottom-5 duration-300"
    >
      <div className="flex items-start gap-3.5">
        <div className="relative w-14 h-18 overflow-hidden bg-neutral-100 shrink-0 border border-neutral-200">
          <Image
            src={lastAddedItem.image}
            alt={lastAddedItem.name}
            fill
            className="object-cover"
          />
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5 text-[10px] text-neutral-500 font-medium uppercase tracking-[0.2em] mb-0.5">
            <Check className="w-3 h-3 text-black" />
            <span>Reserved in Bag</span>
          </div>

          <h4 className="font-serif text-base text-neutral-950 truncate font-normal">
            {lastAddedItem.name}
          </h4>

          <p className="text-[11px] text-neutral-500 font-sans mt-0.5">
            {lastAddedItem.size} • Qty {lastAddedItem.quantity}
          </p>

          <div className="mt-3 flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                dismissToast();
                openCartDrawer();
              }}
              className="inline-flex items-center gap-1 text-[11px] font-sans uppercase tracking-[0.16em] font-medium text-neutral-900 hover:text-neutral-500 underline underline-offset-4"
            >
              <span>Inspect Bag</span>
              <ArrowRight className="w-3 h-3" />
            </button>

            <Link
              href="/checkout"
              onClick={dismissToast}
              className="inline-flex items-center justify-center px-3.5 py-1.5 bg-neutral-950 text-white text-[10px] font-sans uppercase tracking-[0.18em] font-medium hover:bg-neutral-800 transition-colors"
            >
              Checkout
            </Link>
          </div>
        </div>

        <button
          type="button"
          onClick={dismissToast}
          aria-label="Close notification"
          className="text-neutral-400 hover:text-black transition-colors p-1 -mr-1 -mt-1"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </aside>
  );
};

export default CartToast;
