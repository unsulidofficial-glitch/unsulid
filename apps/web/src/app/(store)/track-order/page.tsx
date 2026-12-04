import React from 'react';
import type { Metadata } from 'next';
import TrackOrderClient from './TrackOrderClient';

export const metadata: Metadata = {
  title: 'Track Your Order',
  description: 'Check live dispatch and delivery milestones for your UNSULID HIGH CLASS order.',
  robots: {
    index: false,
    follow: false,
  },
};

export default function TrackOrderPage() {
  return <TrackOrderClient />;
}
