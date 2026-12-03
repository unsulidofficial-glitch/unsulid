'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { useCart } from '@/context/CartContext';
import { api } from '@/lib/api';

function getOrCreateVisitorId(): string {
  if (typeof window === 'undefined') return '';
  try {
    let id = sessionStorage.getItem('unsulid_visitor_id');
    if (!id) {
      id = 'vis_' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
      sessionStorage.setItem('unsulid_visitor_id', id);
    }
    return id;
  } catch {
    return 'vis_' + Math.random().toString(36).slice(2, 10);
  }
}

export const VisitorTracker = () => {
  const pathname = usePathname();
  const { cartCount, breakdown } = useCart();
  const initialReferrerRef = useRef<string>('');
  const initialUtmRef = useRef<string>('');

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (!initialReferrerRef.current) {
      initialReferrerRef.current = document.referrer || '';
    }
    const params = new URLSearchParams(window.location.search);
    const utm = params.get('utm_source') || params.get('ref') || '';
    if (utm && !initialUtmRef.current) {
      initialUtmRef.current = utm;
    }
  }, []);

  useEffect(() => {
    if (!pathname || pathname.startsWith('/admin')) return;

    const sendBeat = () => {
      const sessionId = getOrCreateVisitorId();
      if (!sessionId) return;
      const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;

      api.analytics
        .heartbeat({
          sessionId,
          page: pathname,
          referrer: initialReferrerRef.current,
          utmSource: initialUtmRef.current,
          deviceType: isMobile ? 'Mobile' : 'Desktop',
          cartCount,
          cartTotal: breakdown?.subtotal || 0,
        })
        .catch(() => {
          // Silent fallback if API offline
        });
    };

    sendBeat();
    const timer = setInterval(sendBeat, 25000);
    return () => clearInterval(timer);
  }, [pathname, cartCount, breakdown?.subtotal]);

  return null;
};

export default VisitorTracker;
