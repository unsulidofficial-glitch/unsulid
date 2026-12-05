'use client';

import React, { useEffect } from 'react';
import { usePathname } from 'next/navigation';

/**
 * Global storefront luxury motion engine:
 * 1. Scroll-reveal choreography (IntersectionObserver + route-change + safety reveal).
 * 2. Tactile finger-tap / click pulse ripple across Mobile & Desktop without altering the default cursor.
 */
export const StoreMotionEngine: React.FC = () => {
  const pathname = usePathname();

  // Scroll Reveal Observer (re-runs smoothly across route changes)
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const nodes = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]'));
    if (nodes.length === 0) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || typeof IntersectionObserver === 'undefined') {
      nodes.forEach((el) => el.classList.add('is-revealed'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -40px 0px' }
    );

    nodes.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.95) {
        el.classList.add('is-revealed');
      } else {
        observer.observe(el);
      }
    });

    // Safety fallback so nothing can stay hidden on ultra-fast scroll
    const safetyTimer = setTimeout(() => {
      nodes.forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight + 120) {
          el.classList.add('is-revealed');
        }
      });
    }, 1200);

    return () => {
      clearTimeout(safetyTimer);
      observer.disconnect();
    };
  }, [pathname]);

  // Tactile Tap / Click Ripple Pulse (preserves native default cursor)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const handlePointerDown = (e: PointerEvent) => {
      const ripple = document.createElement('span');
      ripple.className = 'unsulid-tap-ripple';
      ripple.style.left = `${e.clientX}px`;
      ripple.style.top = `${e.clientY}px`;
      document.body.appendChild(ripple);
      setTimeout(() => ripple.remove(), 550);
    };

    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    return () => window.removeEventListener('pointerdown', handlePointerDown);
  }, []);

  return null;
};

export default StoreMotionEngine;
