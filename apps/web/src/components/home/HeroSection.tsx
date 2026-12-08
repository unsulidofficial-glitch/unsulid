'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import Container from '@/components/ui/Container';
import TiltCard from '@/components/motion/TiltCard';
import { cn } from '@/lib/utils';

export interface HeroSectionProps {
  className?: string;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ className }) => {
  const [pointerShift, setPointerShift] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType !== 'mouse') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 18;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 18;
    setPointerShift({ x: nx, y: ny });
  };

  return (
    <section
      aria-label="Hero Luxury Campaign"
      onPointerMove={handleMouseMove}
      onPointerLeave={() => setPointerShift({ x: 0, y: 0 })}
      className={cn(
        'relative w-full overflow-hidden bg-[#FAF8F3] text-[#08090B] border-b border-[#08090B]/10',
        className
      )}
    >
      <Container className="py-12 sm:py-18 lg:py-24 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* LEFT EDITORIAL COLUMN */}
          <div className="lg:col-span-6 flex flex-col items-start text-left">
            <div data-reveal="left" className="flex items-center gap-3 mb-6">
              <span className="w-2 h-2 rounded-full bg-[#CDF22B] animate-unsulid-dot" />
              <span className="text-[10px] sm:text-[11px] font-mono uppercase tracking-[0.26em] text-[#08090B]/70 font-semibold">
                UNSULID HIGH CLASS • EAU DE PARFUM
              </span>
              <span className="w-10 h-[1.5px] bg-[#CDF22B]" />
            </div>

            <h1
              data-reveal=""
              style={{ transitionDelay: '90ms' }}
              className="font-serif text-5xl sm:text-6xl lg:text-[4.35rem] text-[#08090B] font-semibold leading-[0.98] tracking-tight mb-6"
            >
              UNSULID Luxury Perfumes.{' '}
              <span className="block">
                Crafted for Presence
                <span
                  aria-hidden="true"
                  className="inline-block w-3.5 h-3.5 sm:w-4 sm:h-4 rounded-full bg-[#CDF22B] ml-1.5 align-baseline animate-unsulid-dot"
                />
              </span>
            </h1>

            <p
              data-reveal=""
              style={{ transitionDelay: '180ms' }}
              className="font-sans text-xs sm:text-sm text-[#08090B]/75 max-w-md leading-relaxed mb-9"
            >
              Welcome to the official <strong className="text-[#08090B]">UNSULID India</strong> storefront. Explore direct-to-consumer 50 ml Eau de Parfum editions: <strong className="text-[#08090B]">UNSULID HIGH CLASS</strong> for daytime wear (₹1,499), <strong className="text-[#08090B]">UNSULID BLACK</strong> for bold evenings (₹1,699), or both together in <strong className="text-[#08090B]">The Inaugural Duet</strong> (₹2,599).
            </p>

            <div
              data-reveal=""
              style={{ transitionDelay: '260ms' }}
              className="flex flex-wrap items-center gap-3 w-full sm:w-auto"
            >
              <Link
                href="/shop"
                data-cursor-label="SHOP"
                className="luxury-sheen-btn inline-flex items-center justify-center gap-3 px-7 py-3.5 rounded-full border border-[#08090B] bg-transparent text-[#08090B] font-mono text-[11px] uppercase tracking-[0.18em] font-semibold hover:bg-[#08090B] hover:text-[#FAF8F3] transition-all"
              >
                <span>Explore Creations</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>

              <Link
                href="/product/black"
                data-cursor-label="BLACK"
                className="luxury-sheen-btn inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-full bg-[#08090B] text-[#FAF8F3] font-mono text-[11px] uppercase tracking-[0.18em] font-semibold hover:bg-[#17191E] transition-all shadow-lg"
              >
                <span>Experience Black</span>
                <span className="w-2.5 h-2.5 rounded-full bg-[#CDF22B] animate-unsulid-dot" />
              </Link>
            </div>
          </div>

          {/* RIGHT SCULPTURAL FLACON FRAME — 3D Tilt + Pointer Parallax + Floating Neon Orb */}
          <div data-reveal="zoom" style={{ transitionDelay: '150ms' }} className="lg:col-span-6 grid grid-cols-12 gap-4 items-center">
            <div className="col-span-12 sm:col-span-10 relative">
              <TiltCard
                maxTilt={5.5}
                data-cursor-label="EXPLORE"
                className="rounded-[2rem] shadow-[0_30px_80px_rgba(8,9,11,0.28)]"
              >
                <Link
                  href="/product/the-inaugural-duet"
                  className="group block relative aspect-[4/4.2] w-full rounded-[2rem] overflow-hidden bg-[#08090B] border border-[#08090B]/20"
                >
                  <div
                    aria-hidden="true"
                    className="animate-unsulid-orb absolute top-6 right-6 w-24 h-24 sm:w-32 sm:h-32 rounded-full bg-gradient-to-br from-[#CDF22B] to-[#98BA10] shadow-[0_0_55px_rgba(205,242,43,0.5)] pointer-events-none z-10 opacity-90"
                  />
                  <Image
                    src="/images/banners/hero-quiet-luxury.jpg"
                    alt="UNSULID HIGH CLASS and BLACK 50ml Eau de Parfum bottles"
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 45vw"
                    className="object-cover object-center select-none relative z-10 mix-blend-lighten opacity-95 transition-transform duration-700 ease-out group-hover:scale-105"
                    style={{
                      transform: `translate3d(${pointerShift.x * -0.4}px, ${pointerShift.y * -0.4}px, 0) scale(1.03)`,
                    }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#08090B] via-transparent to-[#08090B]/30 pointer-events-none z-10" />

                  <div className="animate-unsulid-float absolute bottom-4 left-4 right-4 z-20 flex items-center justify-between gap-3 px-4 py-3 rounded-2xl bg-[#08090B]/90 backdrop-blur-md border border-white/15 text-[#FAF8F3]">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#CDF22B] animate-unsulid-dot" />
                      <span className="font-mono text-[10px] uppercase tracking-[0.18em]">
                        HIGH CLASS • BLACK
                      </span>
                    </div>
                    <span className="font-mono text-[10px] text-[#CDF22B] font-bold">
                      50 ML EDP
                    </span>
                  </div>
                </Link>
              </TiltCard>
            </div>

            <div className="hidden sm:flex sm:col-span-2 flex-col items-start gap-2.5 pl-2 border-l border-[#08090B]/15">
              {['HIGH CLASS', 'BLACK', '50 ML EDP', 'SURAT HUB'].map((tag, i) => (
                <span
                  key={tag}
                  data-reveal="right"
                  style={{ transitionDelay: `${220 + i * 70}ms` }}
                  className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-[#08090B]/65 font-semibold hover:text-[#08090B] transition-colors"
                >
                  {tag}
                </span>
              ))}
              <span className="w-5 h-[2px] bg-[#CDF22B] mt-1" />
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
};

export default HeroSection;
