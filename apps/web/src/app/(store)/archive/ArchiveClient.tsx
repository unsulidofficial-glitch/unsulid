'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Calendar,
  Compass,
  Crown,
  Layers,
  Lock,
  Sparkles,
  User,
} from 'lucide-react';
import Container from '@/components/ui/Container';
import TiltCard from '@/components/motion/TiltCard';
import { ProductDetailData } from '@/data/products';
import { cn } from '@/lib/utils';

type CircleTabId = 'signature' | 'seasonal' | 'occasional' | 'limited';

export interface ArchiveClientProps {
  coreProduct: ProductDetailData;
}

interface SeasonalWindow {
  code: string;
  window: string;
  months: [number, number];
  title: string;
  vibe: string;
  stockCount: number | null;
}

const seasonalWindows: SeasonalWindow[] = [
  {
    code: '01',
    window: 'Jan – Feb',
    months: [1, 2],
    title: 'Winter Command',
    vibe: 'Cold morning air, quiet discipline, and stepping into rooms before anyone else arrives.',
    stockCount: null,
  },
  {
    code: '02',
    window: 'Mar – Apr',
    months: [3, 4],
    title: 'Daylight Ascent',
    vibe: 'Sharp ambition, focused hours, and clean momentum through decisive spring days.',
    stockCount: null,
  },
  {
    code: '03',
    window: 'May – Jun',
    months: [5, 6],
    title: 'Solar Discipline',
    vibe: 'Built for relentless summer heat — steady composure when everyone else slows down.',
    stockCount: null,
  },
  {
    code: '04',
    window: 'Jul – Aug',
    months: [7, 8],
    title: 'Monsoon Reserve',
    vibe: 'Rain-washed stillness, late-night focus, and building what others only talk about.',
    stockCount: null,
  },
  {
    code: '05',
    window: 'Sep – Oct',
    months: [9, 10],
    title: 'Golden Hour Power',
    vibe: 'Warm twilight presence crafted for long evenings, milestones, and earned victories.',
    stockCount: null,
  },
  {
    code: '06',
    window: 'Nov – Dec',
    months: [11, 12],
    title: 'Black-Tie Legacy',
    vibe: 'Year-end gatherings, elevated standards, and owning every room with calm authority.',
    stockCount: null,
  },
];

const occasionalDrops = [
  {
    code: 'OCCASION I',
    timing: 'Annual • Major Festivals',
    title: 'Celebration Reserve',
    vibe: 'Crafted for nights where ambition honors tradition — unlocked strictly during flagship festivals.',
    rule: 'Returns once every year • Leftover bottles held at Reserve Value',
  },
  {
    code: 'OCCASION II',
    timing: 'Annual • Milestone Ceremonies',
    title: 'Gala & Ceremonial Edit',
    vibe: 'Deep black-tie poise reserved for landmark celebrations, weddings, and defining evenings.',
    rule: 'Opens in celebration window only • Vaulted afterward',
  },
  {
    code: 'OCCASION III',
    timing: 'Annual • Cultural Gatherings',
    title: 'Victory Capsule',
    vibe: 'Built for shared milestones along the UNSULID journey — scarce by intent, timeless in memory.',
    rule: 'Same festival window annually • Never placed on markdown',
  },
];

const limitedDrops = [
  {
    code: 'LIMITED NO. 01',
    rule: 'One-Time Run • Zero Scheduled Repeat',
    title: 'Inner Circle Study I',
    vibe: 'Created in small runs for loyal companions walking with UNSULID. Once completed, this exact formula may never return again.',
    status: 'Opening Soon • Reserve Quantity Only',
  },
  {
    code: 'LIMITED NO. 02',
    rule: 'Strictly Limited Batch • Patrons First',
    title: 'Nocturne Reserve II',
    vibe: 'Standalone creative experiment with zero forced continuity — reserved to reward loyalty as we climb toward 4,000 bottles.',
    status: 'Opening Soon • Loyal Patron Priority',
  },
];

export const ArchiveClient: React.FC<ArchiveClientProps> = ({ coreProduct }) => {
  const [activeTab, setActiveTab] = useState<CircleTabId>('signature');
  const [currentMonth, setCurrentMonth] = useState<number>(12);

  useEffect(() => {
    setCurrentMonth(new Date().getMonth() + 1);
  }, []);

  const seasonalList = useMemo(() => {
    return seasonalWindows.map((item) => {
      const [m1, m2] = item.months;
      const isCurrent = currentMonth === m1 || currentMonth === m2;
      const isPast = currentMonth > m2;
      return {
        ...item,
        status: isCurrent
          ? ('ACTIVE WINDOW' as const)
          : isPast
            ? ('IN RESERVE' as const)
            : ('UPCOMING' as const),
      };
    });
  }, [currentMonth]);

  const tabs: { id: CircleTabId; label: string; sub: string }[] = [
    { id: 'signature', label: 'Signature', sub: 'Year-Round Foundation' },
    { id: 'seasonal', label: 'Seasonal', sub: '6 Bi-Monthly Drops' },
    { id: 'occasional', label: 'Occasional Edition', sub: 'Annual Celebrations' },
    { id: 'limited', label: 'Limited Edition', sub: 'Zero Continuity' },
  ];

  return (
    <div className="w-full bg-[#FAF8F3] text-[#08090B]">
      {/* BESPOKE PRIVATE CIRCLE TOP BAR — Pure Sanctuary Chrome (No Store Header, No Bag/Checkout) */}
      <div className="sticky top-0 z-40 w-full bg-[#08090B]/95 backdrop-blur-md text-[#FAF8F3] border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 h-16 sm:h-18 flex items-center justify-between gap-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-[10px] sm:text-[11px] font-mono uppercase tracking-[0.2em] text-white/75 hover:text-white transition-colors shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Back to Store</span>
            <span className="sm:hidden">Store</span>
          </Link>

          <div className="text-center select-none">
            <span className="font-serif text-base sm:text-lg tracking-[0.22em] text-white uppercase block">
              THE PRIVATE CIRCLE
            </span>
            <span className="text-[8px] font-mono uppercase tracking-[0.3em] text-white/45 block">
              UNSULID® LOYALTY SANCTUARY
            </span>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-[9px] font-mono uppercase tracking-[0.18em] text-white/85">
              Open Preview
            </span>
            <Link
              href="/account"
              aria-label="Member Profile"
              className="p-1.5 text-white/75 hover:text-white transition-colors"
            >
              <User className="w-4 h-4 stroke-[1.6]" />
            </Link>
          </div>
        </div>
      </div>

      {/* OBSIDIAN PRIVATE CIRCLE MANIFESTO HERO */}
      <section className="w-full bg-[#08090B] text-[#FAF8F3] py-14 sm:py-20 border-b border-white/10">
        <Container>
          <div data-reveal="" className="max-w-3xl mx-auto text-center">
            <div className="inline-flex flex-wrap items-center justify-center gap-2 px-3.5 py-1.5 rounded-full bg-white/[0.06] border border-white/15 text-[9.5px] font-mono uppercase tracking-[0.24em] text-white/80 mb-5">
              <Crown className="w-3.5 h-3.5 text-white" />
              <span>LOYALTY RESERVE • FREE PUBLIC PREVIEW ACTIVE</span>
            </div>

            <h1 className="font-serif text-3xl sm:text-5xl lg:text-[3.4rem] text-white font-semibold tracking-tight leading-[1.08] mb-5">
              For Those Walking The UNSULID Journey From Day One.
            </h1>

            <p className="font-sans text-xs sm:text-sm text-white/75 leading-relaxed max-w-2xl mx-auto mb-4">
              The Private Circle is built for people who stand with UNSULID as we grow from one bottle into a complete lifestyle house. Here lives the full blueprint of our releases —{' '}
              <strong className="text-white">zero storefront distractions, zero checkout, pure clarity</strong>.
            </p>

            <p className="font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.18em] text-white/50 max-w-xl mx-auto mb-9">
              Currently unlocked openly for everyone during Batch 01 — future entry will be reserved strictly for loyal &amp; valued UNSULID patrons.
            </p>

            {/* Clean Symmetrical 4-Tab Selector in Exact Order */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 max-w-4xl mx-auto">
              {tabs.map((tab) => {
                const isSelected = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={cn(
                      'p-4 rounded-2xl border text-center transition-all duration-300 cursor-pointer active:scale-95',
                      isSelected
                        ? 'bg-[#FAF8F3] text-[#08090B] border-[#FAF8F3] shadow-[0_12px_35px_rgba(255,255,255,0.12)]'
                        : 'bg-white/[0.04] text-[#FAF8F3] border-white/15 hover:bg-white/[0.09] hover:border-white/35'
                    )}
                  >
                    <span
                      className={cn(
                        'block text-[8.5px] font-mono uppercase tracking-[0.2em] mb-1',
                        isSelected ? 'text-[#08090B]/60' : 'text-white/50'
                      )}
                    >
                      {tab.sub}
                    </span>
                    <span className="font-serif text-base sm:text-lg font-semibold block">
                      {tab.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </Container>
      </section>

      {/* PURE DETAIL-ONLY CHAPTERS (NO IMAGES, NO CHECKOUT) */}
      <section className="w-full py-14 sm:py-20 border-b border-[#08090B]/10">
        <Container>
          {/* 1. SIGNATURE */}
          {activeTab === 'signature' && (
            <div className="max-w-6xl mx-auto">
              <div className="max-w-2xl mx-auto text-center mb-10 sm:mb-12">
                <span className="text-[10px] font-mono uppercase tracking-[0.26em] text-[#08090B]/55 font-semibold block mb-2">
                  01 • SIGNATURE
                </span>
                <h2 className="font-serif text-3xl sm:text-4xl text-[#08090B] font-semibold mb-3">
                  The Year-Round Foundation
                </h2>
                <p className="font-sans text-xs sm:text-sm text-[#08090B]/70 leading-relaxed">
                  Three permanent, accessible fragrances built for daily momentum, quiet ambition, and effortless presence 365 days a year.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 items-stretch">
                {/* Active #1: HIGH CLASS (Pure Typographic Spec Card — Zero Image / Zero Checkout) */}
                <TiltCard
                  maxTilt={3.5}
                  className="bg-[#08090B] text-[#FAF8F3] rounded-3xl border border-[#08090B] p-7 sm:p-8 shadow-xl flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-6">
                      <span className="px-3 py-1 rounded-full bg-[#FAF8F3] text-[#08090B] text-[9px] font-mono uppercase tracking-[0.18em] font-bold">
                        SIGNATURE 01 • LIVE
                      </span>
                      <Compass className="w-4 h-4 text-white/60" />
                    </div>

                    <h3 className="font-serif text-3xl font-semibold text-white mb-2">
                      {coreProduct.name}
                    </h3>
                    <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/55 mb-5">
                      {coreProduct.concentration} • 50 ML EDITION
                    </p>
                    <p className="font-sans text-xs sm:text-sm text-white/75 leading-relaxed mb-6">
                      Our inaugural everyday standard — crafted for people who carry quiet discipline before the applause arrives.
                    </p>
                  </div>

                  <div className="pt-5 border-t border-white/15 space-y-2.5 text-[11px] font-sans text-white/80">
                    <div className="flex justify-between gap-2">
                      <span className="text-white/50">Availability</span>
                      <span className="font-medium">All 12 Months • Year-Round</span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-white/50">Batch Status</span>
                      <span className="font-mono text-[10.5px]">{coreProduct.stockStatus}</span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-white/50">Reserve Stock</span>
                      <span className="font-mono text-[10.5px]">
                        {typeof coreProduct.stock === 'number'
                          ? `${coreProduct.stock} Bottles Available`
                          : 'Batch 01 Active'}
                      </span>
                    </div>
                  </div>
                </TiltCard>

                {/* Upcoming Signature 02 & 03 */}
                {[
                  {
                    badge: 'SIGNATURE 02 • IN DEVELOPMENT',
                    title: 'Second Foundation',
                    copy: 'Expanding the accessible permanent line so every loyal member has a daily signature suited to their pace.',
                    availability: 'All 12 Months Upon Release',
                    status: 'Formula & Cube Bottle Finalizing',
                  },
                  {
                    badge: 'SIGNATURE 03 • PLANNED',
                    title: 'Third Foundation',
                    copy: 'Completes the timeless UNSULID core trio before the house shifts focus toward rare bi-monthly seasonal chapters.',
                    availability: 'All 12 Months Upon Release',
                    status: 'Scheduled After Core II',
                  },
                ].map((slot) => (
                  <TiltCard
                    key={slot.badge}
                    maxTilt={3.5}
                    className="bg-white rounded-3xl border border-[#08090B]/15 p-7 sm:p-8 flex flex-col justify-between shadow-[0_8px_28px_rgba(8,9,11,0.04)]"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-6">
                        <span className="inline-block px-3 py-1 rounded-full bg-[#FAF8F3] border border-[#08090B]/15 text-[9px] font-mono uppercase tracking-[0.18em] text-[#08090B]/70 font-semibold">
                          {slot.badge}
                        </span>
                        <Lock className="w-3.5 h-3.5 text-[#08090B]/40" />
                      </div>

                      <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-[#08090B] mb-3">
                        {slot.title}
                      </h3>
                      <p className="font-sans text-xs sm:text-sm text-[#08090B]/65 leading-relaxed mb-6">
                        {slot.copy}
                      </p>
                    </div>

                    <div className="pt-5 border-t border-[#08090B]/10 space-y-2.5 text-[11px] font-sans text-[#08090B]/75">
                      <div className="flex justify-between gap-2">
                        <span className="text-[#08090B]/50">Availability</span>
                        <span className="font-medium">{slot.availability}</span>
                      </div>
                      <div className="flex justify-between gap-2">
                        <span className="text-[#08090B]/50">Current Stage</span>
                        <span className="font-mono text-[10.5px]">{slot.status}</span>
                      </div>
                    </div>
                  </TiltCard>
                ))}
              </div>
            </div>
          )}

          {/* 2. SEASONAL (SYMMETRICAL 6-CARD BI-MONTHLY GRID — ZERO IMAGES / ZERO CHECKOUT) */}
          {activeTab === 'seasonal' && (
            <div className="max-w-6xl mx-auto">
              <div className="max-w-2xl mx-auto text-center mb-10 sm:mb-12">
                <span className="text-[10px] font-mono uppercase tracking-[0.26em] text-[#08090B]/55 font-semibold block mb-2">
                  02 • SEASONAL (6 CHAPTERS / YEAR)
                </span>
                <h2 className="font-serif text-3xl sm:text-4xl text-[#08090B] font-semibold mb-3">
                  Six Two-Month Chapters
                </h2>
                <p className="font-sans text-xs sm:text-sm text-[#08090B]/70 leading-relaxed">
                  Each edition unlocks for <strong className="text-[#08090B]">2 months only</strong>. When its window ends, remaining bottles lock into The Private Circle at elevated reserve value until the same two months return next year.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {seasonalList.map((ch) => {
                  const isLive = ch.status === 'ACTIVE WINDOW';
                  return (
                    <TiltCard
                      key={ch.code}
                      maxTilt={3.5}
                      className={cn(
                        'rounded-3xl border p-7 flex flex-col justify-between transition-all duration-300',
                        isLive
                          ? 'bg-[#08090B] text-[#FAF8F3] border-[#08090B] shadow-2xl'
                          : 'bg-white text-[#08090B] border-[#08090B]/12 shadow-[0_8px_28px_rgba(8,9,11,0.04)]'
                      )}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-5">
                          <span
                            className={cn(
                              'inline-flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-[0.2em] font-semibold',
                              isLive ? 'text-white/75' : 'text-[#08090B]/55'
                            )}
                          >
                            <Calendar className="w-3.5 h-3.5" />
                            <span>{ch.window}</span>
                          </span>

                          <span
                            className={cn(
                              'px-2.5 py-0.5 rounded-full text-[8.5px] font-mono uppercase tracking-[0.16em] font-bold',
                              isLive
                                ? 'bg-[#FAF8F3] text-[#08090B]'
                                : 'bg-[#FAF8F3] text-[#08090B]/70 border border-[#08090B]/15'
                            )}
                          >
                            {ch.status}
                          </span>
                        </div>

                        <h3
                          className={cn(
                            'font-serif text-2xl font-semibold mb-2',
                            isLive ? 'text-white' : 'text-[#08090B]'
                          )}
                        >
                          {ch.code}. {ch.title}
                        </h3>

                        <p
                          className={cn(
                            'font-sans text-xs leading-relaxed mb-6',
                            isLive ? 'text-white/75' : 'text-[#08090B]/65'
                          )}
                        >
                          {ch.vibe}
                        </p>
                      </div>

                      <div
                        className={cn(
                          'pt-4 border-t space-y-1.5 text-[11px] font-sans',
                          isLive
                            ? 'border-white/15 text-white/80'
                            : 'border-[#08090B]/10 text-[#08090B]/70'
                        )}
                      >
                        <div className="flex justify-between gap-2">
                          <span className="opacity-65">Public Window</span>
                          <span className="font-medium">{ch.window} Annually</span>
                        </div>
                        <div className="flex justify-between gap-2">
                          <span className="opacity-65">Reserve Stock</span>
                          <span className="font-mono text-[10.5px]">
                            {typeof ch.stockCount === 'number'
                              ? `${ch.stockCount} Bottles Left`
                              : 'Opens Post Signature Line'}
                          </span>
                        </div>
                      </div>
                    </TiltCard>
                  );
                })}
              </div>
            </div>
          )}

          {/* 3. OCCASIONAL EDITION */}
          {activeTab === 'occasional' && (
            <div className="max-w-6xl mx-auto">
              <div className="max-w-2xl mx-auto text-center mb-10 sm:mb-12">
                <span className="text-[10px] font-mono uppercase tracking-[0.26em] text-[#08090B]/55 font-semibold block mb-2">
                  03 • OCCASIONAL EDITION
                </span>
                <h2 className="font-serif text-3xl sm:text-4xl text-[#08090B] font-semibold mb-3">
                  Crafted For Defining Celebrations
                </h2>
                <p className="font-sans text-xs sm:text-sm text-[#08090B]/70 leading-relaxed">
                  Released strictly for major festivals and landmark ceremonies — returning on that exact annual occasion while unsold bottles sit in reserve.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {occasionalDrops.map((item) => (
                  <TiltCard
                    key={item.code}
                    maxTilt={3.5}
                    className="rounded-3xl bg-[#08090B] text-[#FAF8F3] p-7 sm:p-8 flex flex-col justify-between shadow-xl"
                  >
                    <div>
                      <span className="inline-flex items-center gap-1.5 text-[9.5px] font-mono uppercase tracking-[0.22em] text-white/65 mb-4">
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>{item.timing}</span>
                      </span>
                      <h3 className="font-serif text-2xl font-medium text-white mb-3">
                        {item.title}
                      </h3>
                      <p className="font-sans text-xs text-white/75 leading-relaxed mb-6">
                        {item.vibe}
                      </p>
                    </div>
                    <div className="pt-4 border-t border-white/15 text-[10px] font-mono uppercase tracking-wider text-white/60">
                      {item.rule}
                    </div>
                  </TiltCard>
                ))}
              </div>
            </div>
          )}

          {/* 4. LIMITED EDITION */}
          {activeTab === 'limited' && (
            <div className="max-w-4xl mx-auto">
              <div className="max-w-2xl mx-auto text-center mb-10 sm:mb-12">
                <span className="text-[10px] font-mono uppercase tracking-[0.26em] text-[#08090B]/55 font-semibold block mb-2">
                  04 • LIMITED EDITION
                </span>
                <h2 className="font-serif text-3xl sm:text-4xl text-[#08090B] font-semibold mb-3">
                  Rare Chapters. Zero Continuity Guarantee.
                </h2>
                <p className="font-sans text-xs sm:text-sm text-[#08090B]/70 leading-relaxed">
                  Independent batches created purely as milestones along our journey — no guaranteed return, built for loyal insiders who value rarity.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {limitedDrops.map((ed) => (
                  <TiltCard
                    key={ed.code}
                    maxTilt={3.5}
                    className="rounded-3xl bg-white border border-[#08090B]/15 p-8 flex flex-col justify-between shadow-[0_12px_35px_rgba(8,9,11,0.05)]"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-5">
                        <span className="text-[9.5px] font-mono uppercase tracking-[0.2em] text-[#08090B]/55 font-semibold">
                          {ed.code}
                        </span>
                        <span className="px-3 py-1 rounded-full bg-[#08090B] text-[#FAF8F3] text-[8.5px] font-mono uppercase tracking-wider font-semibold">
                          NON-RECURRING
                        </span>
                      </div>
                      <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-[#08090B] mb-2">
                        {ed.title}
                      </h3>
                      <p className="font-mono text-[10px] uppercase tracking-wider text-[#08090B]/50 mb-4">
                        {ed.rule}
                      </p>
                      <p className="font-sans text-xs sm:text-sm text-[#08090B]/70 leading-relaxed mb-6">
                        {ed.vibe}
                      </p>
                    </div>
                    <div className="pt-4 border-t border-[#08090B]/10 flex items-center justify-between text-[10px] font-mono uppercase tracking-wider text-[#08090B]/60">
                      <span>{ed.status}</span>
                      <Layers className="w-3.5 h-3.5" />
                    </div>
                  </TiltCard>
                ))}
              </div>
            </div>
          )}
        </Container>
      </section>
    </div>
  );
};

export default ArchiveClient;
