'use client';

import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import FlagshipStorefrontArchitectural from '@/components/store/FlagshipStorefrontArchitectural';

interface StoreEntranceContextValue {
  isEntering: boolean;
  triggerEntrance: (targetPath?: string) => void;
}

const StoreEntranceContext = createContext<StoreEntranceContextValue>({
  isEntering: false,
  triggerEntrance: () => {},
});

export function useStoreEntrance() {
  return useContext(StoreEntranceContext);
}

const ENTRANCE_DURATION_MS = 4000;

export function StoreEntranceProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [isEntering, setIsEntering] = useState(false);
  const [progress, setProgress] = useState(0);
  const timersRef = useRef<number[]>([]);
  const rafRef = useRef<number>(0);

  const clearEntrance = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
    if (rafRef.current) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    }
    document.documentElement.style.overflow = '';
    document.body.style.overflow = '';
  }, []);

  useEffect(() => {
    return () => clearEntrance();
  }, [clearEntrance]);

  const triggerEntrance = useCallback(
    (targetPath = '/shop') => {
      if (isEntering) return;
      clearEntrance();
      router.prefetch(targetPath);

      const preload = new window.Image();
      preload.src = '/images/store/boutique-interior-360.jpg';

      setIsEntering(true);
      setProgress(0);

      document.documentElement.style.overflow = 'hidden';
      document.body.style.overflow = 'hidden';

      const start = performance.now();
      const tick = (now: number) => {
        const elapsed = now - start;
        const p = Math.min(1, elapsed / ENTRANCE_DURATION_MS);
        setProgress(p);
        if (p < 1) {
          rafRef.current = window.requestAnimationFrame(tick);
        }
      };
      rafRef.current = window.requestAnimationFrame(tick);

      // Navigate quietly mid-flight so the live 360 room renders ready beneath the parting glass doorway
      const navTimer = window.setTimeout(() => {
        router.push(targetPath);
      }, 1750);

      const finishTimer = window.setTimeout(() => {
        setIsEntering(false);
        setProgress(0);
        clearEntrance();
      }, ENTRANCE_DURATION_MS);

      timersRef.current.push(navTimer, finishTimer);
    },
    [clearEntrance, isEntering, router]
  );

  // Single continuous smooth 4.0s drone camera glide directly through center glass doors
  // (No separate flat popup image layer blocking the middle!)
  const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);
  const flyEased = easeOutCubic(Math.min(1, progress / 0.88));
  const droneScale = 1 + flyEased * 2.55;
  const droneLiftY = Math.sin(flyEased * Math.PI) * -8;

  const doorOpenProgress = Math.max(0, Math.min(1, (progress - 0.1) / 0.45));
  const overlayFadeOut = Math.max(0, 1 - Math.max(0, (progress - 0.78) / 0.22));

  return (
    <StoreEntranceContext.Provider value={{ isEntering, triggerEntrance }}>
      {children}

      {isEntering && (
        <div
          aria-live="polite"
          aria-label="Entering UNSULID Flagship Boutique"
          className="fixed inset-0 z-[9995] bg-[#EDE8DF] overflow-hidden select-none pointer-events-auto"
          style={{
            opacity: overlayFadeOut,
          }}
        >
          {/* Continuous Drone Glide Straight Through Roadside Storefront Doors */}
          <div
            className="w-full h-full will-change-transform"
            style={{
              transform: `translate3d(0, ${droneLiftY.toFixed(1)}px, 0) scale(${droneScale.toFixed(4)})`,
              transformOrigin: '50% 55%',
            }}
          >
            <FlagshipStorefrontArchitectural doorOpenProgress={doorOpenProgress} />
          </div>

          {/* Minimal Bottom Flight Progress Line */}
          <div className="fixed bottom-7 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-2 w-60 sm:w-72 pointer-events-none">
            <span className="px-3.5 py-1 rounded-full bg-[#08090B]/75 backdrop-blur-sm font-mono text-[9.5px] uppercase tracking-[0.26em] text-[#FAF8F3]">
              {progress < 0.45 ? 'ENTERING UNSULID®' : 'WELCOME INSIDE'}
            </span>
            <div className="w-full h-[2px] rounded-full bg-[#08090B]/20 overflow-hidden">
              <div
                className="h-full bg-[#08090B] rounded-full"
                style={{ width: `${(progress * 100).toFixed(1)}%` }}
              />
            </div>
          </div>
        </div>
      )}
    </StoreEntranceContext.Provider>
  );
}
