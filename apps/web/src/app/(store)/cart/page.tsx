import React from 'react';
import type { Metadata } from 'next';
import CartClient from './CartClient';

export const metadata: Metadata = {
  title: 'Shopping Bag',
  description: 'Review your selected UNSULID HIGH CLASS Eau de Parfum bottles before checkout.',
  robots: {
    index: false,
    follow: false,
  },
};

export default function CartPage() {
  return <CartClient />;
}
