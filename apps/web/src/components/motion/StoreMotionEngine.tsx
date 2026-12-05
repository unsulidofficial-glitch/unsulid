'use client';

import React, { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';

/**
 * Global storefront luxury motion engine:
 * 1. Desktop/Laptop: GPU-lerped custom cursor ring + magnetic interactive state + soft aura.
 * 2. Mobile & Desktop: Tactile finger-tap ripple ring + IntersectionObserver scroll-reveal choreography.
 */
export const StoreMotionEngine: React.FC = () => {
  const pathname = usePathname();
  const ringRef = useRef<HTMLDivElement | null>(null);
  const dotRef = useRef<HTMLDivElement | null>(null);
  const labelRef = useRef<HTMLSpanElement | null>(null);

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

  // Desktop Cursor + Mobile Touch Tap Ripple
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const isFinePointer = window.matchMedia('(pointer: fine)').matches;
    let rafId = 0;
    let targetX = window.innerWidth / 2;
    let targetY = window.innerHeight / 2;
    let ringX = targetX;
    let ringY = targetY;
    let hasMoved = false;

    const handlePointerMove = (e: PointerEvent) => {
      if (!isFinePointer || e.pointerType !== 'mouse') return;
      targetX = e.clientX;
      targetY = e.clientY;
      hasMoved = true;

      if (dotRef.current) {
        dotRef.current.style.opacity = '1';
        dotRef.current.style.transform = `translate3d(${targetX}px, ${targetY}px, 0)`;
      }
      if (ringRef.current) {
        ringRef.current.style.opacity = '1';
      }

      const targetEl = e.target as HTMLElement | null;
      const interactive = targetEl?.closest('a, button, [data-tilt-card], input, select, label');
      const customLabel = targetEl?.closest('[data-cursor-label]')?.getAttribute('data-cursor-label');

      if (ringRef.current && labelRef.current) {
        if (customLabel) {
          ringRef.current.dataset.state = 'label';
          labelRef.current.textContent = customLabel;
        } else if (interactive) {
          ringRef.current.dataset.state = 'hover';
          labelRef.current.textContent = '';
        } else {
          ringRef.current.dataset.state = 'idle';
          labelRef.current.textContent = '';
        }
      }
    };

    const handlePointerLeave = () => {
      if (ringRef.current) ringRef.current.style.opacity = '0';
      if (dotRef.current) dotRef.current.style.opacity = '0';
    };

    const handlePointerDown = (e: PointerEvent) => {
      if (ringRef.current && isFinePointer && e.pointerType === 'mouse') {
        ringRef.current.classList.add('is-pressed');
        setTimeout(() => ringRef.current?.classList.remove('is-pressed'), 180);
      }

      // Spawn crisp luxury tap/click pulse ripple (works cleanly on mobile touch & laptop click!)
      const ripple = document.createElement('span');
      ripple.className = 'unsulid-tap-ripple';
      ripple.style.left = `${e.clientX}px`;
      ripple.style.top = `${e.clientY}px`;
      document.body.appendChild(ripple);
      setTimeout(() => ripple.remove(), 550);
    };

    const tick = () => {
      if (hasMoved && ringRef.current) {
        ringX += (targetX - ringX) * 0.18;
        ringY += (targetY - ringY) * 0.18;
        ringRef.current.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`;
      }
      rafId = window.requestAnimationFrame(tick);
    };

    if (isFinePointer) {
      window.addEventListener('pointermove', handlePointerMove, { passive: true });
      document.addEventListener('mouseleave', handlePointerLeave);
      rafId = window.requestAnimationFrame(tick);
    }
    window.addEventListener('pointerdown', handlePointerDown, { passive: true });

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('mouseleave', handlePointerLeave);
      window.removeEventListener('pointerdown', handlePointerDown);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <>
      <div
        ref={ringRef}
        aria-hidden="true"
        data-state="idle"
        className="unsulid-cursor-ring hidden md:flex items-center justify-center pointer-events-none fixed top-0 left-0 z-[9999] opacity-0"
      >
        <span
          ref={labelRef}
          className="font-mono text-[9px] font-bold uppercase tracking-[0.16em] text-[#08090B]"
        />
      </div>
      <div
        ref={dotRef}
        aria-hidden="true"
        className="unsulid-cursor-dot hidden md:block pointer-events-none fixed top-0 left-0 z-[9999] opacity-0"
      />
    </>
  );
};

export default StoreMotionEngine;
