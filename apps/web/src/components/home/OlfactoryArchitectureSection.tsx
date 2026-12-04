'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, ShoppingBag, Check } from 'lucide-react';
import Container from '@/components/ui/Container';
import { useCart } from '@/context/CartContext';
import { cn } from '@/lib/utils';

type FlaconKey = 'high-class' | 'black';

interface OlfactoryProfile {
  slug: FlaconKey;
  code: string;
  name: string;
  tagline: string;
  price: number;
  image: string;
  concentration: string;
  longevity: string;
  sillage: string;
  longevityPct: number;
  sillagePct: number;
  moodLabel: string;
  summary: string;
  pyramid: {
    tier: string;
    window: string;
    notes: string[];
    impression: string;
  }[];
}

const profiles: Record<FlaconKey, OlfactoryProfile> = {
  'high-class': {
    slug: 'high-class',
    code: 'EXT-01',
    name: 'HIGH CLASS',
    tagline: 'Luminous Aromatic • Daylight Authority',
    price: 1499,
    image: '/images/products/high-class-quiet-luxury.jpg',
    concentration: '30% Extrait de Parfum',
    longevity: '12–14 Hours',
    sillage: 'Crisp & Architectural',
    longevityPct: 88,
    sillagePct: 82,
    moodLabel: 'Daylight Composure & Boardroom Clarity',
    summary:
      'Engineered to project effortless authority without overwhelming enclosed spaces. Sparkling Calabrian citrus and aromatic lavender settle into a dry, luminous mineral amber trail.',
    pyramid: [
      {
        tier: 'TOP NOTES',
        window: '0 – 30 Minutes',
        notes: ['Italian Bergamot', 'French Lavender', 'Pink Peppercorn'],
        impression: 'Crisp, sun-drenched citrus lift with cool botanical spice.',
      },
      {
        tier: 'HEART NOTES',
        window: '1 – 5 Hours',
        notes: ['Florentine Iris', 'Green Cardamom', 'Clary Sage'],
        impression: 'Powdery tailoring, quiet poise, and herbal precision.',
      },
      {
        tier: 'BASE NOTES',
        window: '6 – 14 Hours',
        notes: ['White Ambergris', 'Virginia Cedarwood', 'Cashmere Musk'],
        impression: 'Clean, skin-hugging warmth with refined mineral depth.',
      },
    ],
  },
  black: {
    slug: 'black',
    code: 'EXT-02',
    name: 'BLACK',
    tagline: 'Smoked Oriental Wood • Nocturnal Presence',
    price: 1699,
    image: '/images/products/black-quiet-luxury.jpg',
    concentration: '30% Extrait de Parfum',
    longevity: '14–18 Hours',
    sillage: 'Commanding & Magnetic',
    longevityPct: 96,
    sillagePct: 92,
    moodLabel: 'Midnight Celebrations & Intimate Evenings',
    summary:
      'A nocturnal study in shadow and smoke. Crushed black pepper and charred woods ignite over dark Madagascar vanilla, rare oud, and supple Tuscan leather.',
    pyramid: [
      {
        tier: 'TOP NOTES',
        window: '0 – 30 Minutes',
        notes: ['Crushed Black Pepper', 'Smoked Bergamot', 'Spiced Nutmeg'],
        impression: 'Sharp nocturnal intrigue with dark, spiced brilliance.',
      },
      {
        tier: 'HEART NOTES',
        window: '1 – 6 Hours',
        notes: ['Omani Frankincense', 'Black Truffle', 'Smoked Vanilla'],
        impression: 'Velvety incense haze laced with rich dark gourmand depth.',
      },
      {
        tier: 'BASE NOTES',
        window: '6 – 18 Hours',
        notes: ['Rare Agarwood (Oud)', 'Tuscan Leather', 'Dark Amber Resin'],
        impression: 'Unforgettable, skin-deep trail that commands the room.',
      },
    ],
  },
};

export interface OlfactoryArchitectureSectionProps {
  className?: string;
}

export const OlfactoryArchitectureSection: React.FC<OlfactoryArchitectureSectionProps> = ({
  className,
}) => {
  const [activeKey, setActiveKey] = useState<FlaconKey>('high-class');
  const [added, setAdded] = useState(false);
  const { addToCart } = useCart();

  const active = profiles[activeKey];

  const handleReserve = () => {
    addToCart({
      slug: active.slug,
      name: active.name,
      category: active.tagline,
      image: active.image,
      size: '50ml',
      quantity: 1,
      pricePlaceholder: `₹${active.price.toLocaleString('en-IN')}`,
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
  };

  return (
    <section
      aria-label="Olfactory Pyramid & Scent Architecture"
      className={cn(
        'w-full py-16 sm:py-24 bg-[#FAF8F3] text-[#08090B] border-b border-[#08090B]/10',
        className
      )}
    >
      <Container>
        {/* Header + Interactive Mood Switcher */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-12 sm:mb-16">
          <div className="max-w-xl">
            <div className="flex items-center gap-2 mb-2.5">
              <span className="w-2 h-2 rounded-full bg-[#CDF22B]" />
              <span className="text-[10px] sm:text-[11px] font-mono uppercase tracking-[0.28em] text-[#08090B]/60 font-semibold">
                OLFACTORY ARCHITECTURE
              </span>
            </div>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-[2.75rem] text-[#08090B] font-semibold tracking-tight">
              Deconstruct the Scent
              <span className="inline-block w-2.5 h-2.5 rounded-full bg-[#CDF22B] ml-1.5" />
            </h2>
            <p className="font-sans text-xs sm:text-sm text-[#08090B]/65 leading-relaxed mt-3">
              Select a flacon below to inspect its three-act evolution on skin — from the opening mist to the lingering 14-hour dry-down.
            </p>
          </div>

          {/* Minimalist Flacon / Mood Toggle */}
          <div className="inline-flex rounded-full border border-[#08090B]/15 bg-white p-1 self-start lg:self-end">
            {(['high-class', 'black'] as FlaconKey[]).map((key) => {
              const item = profiles[key];
              const isSelected = activeKey === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setActiveKey(key)}
                  className={cn(
                    'px-5 sm:px-6 py-2.5 rounded-full text-left transition-all duration-300 cursor-pointer',
                    isSelected
                      ? 'bg-[#08090B] text-[#FAF8F3] shadow-sm font-semibold'
                      : 'bg-transparent text-[#08090B]/65 hover:text-[#08090B]'
                  )}
                >
                  <span
                    className={cn(
                      'text-[8.5px] font-mono uppercase tracking-[0.22em] block',
                      isSelected ? 'text-[#CDF22B]' : 'text-[#08090B]/45'
                    )}
                  >
                    {item.code}
                  </span>
                  <span className="font-serif text-sm sm:text-base tracking-wide block">
                    {item.name}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Interactive Split Grid — Balanced Ivory & Midnight Black */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          {/* LEFT: Flacon Portrait & Performance Specs */}
          <div className="lg:col-span-5 flex flex-col justify-between bg-white text-[#08090B] rounded-3xl border border-[#08090B]/12 overflow-hidden shadow-[0_12px_40px_rgba(8,9,11,0.06)]">
            <div>
              <div className="relative w-full aspect-[4/4.5] bg-[#08090B] overflow-hidden">
                <Image
                  src={active.image}
                  alt={`UNSULID ${active.name} Olfactory Profile`}
                  fill
                  unoptimized
                  sizes="(max-width: 1024px) 100vw, 40vw"
                  className="object-cover object-center w-full h-full transition-all duration-500"
                />
                <div className="absolute top-3 left-3 bg-[#FAF8F3]/95 backdrop-blur-sm px-2.5 py-1 rounded-full border border-[#08090B]/15">
                  <span className="text-[9px] font-mono uppercase tracking-[0.2em] text-[#08090B] font-semibold">
                    {active.code} • 50ML
                  </span>
                </div>
              </div>

              <div className="p-6 sm:p-8 pb-0">
                <span className="text-[9.5px] font-sans uppercase tracking-[0.25em] text-neutral-400 block mb-1">
                  {active.moodLabel}
                </span>
                <h3 className="font-serif text-2xl sm:text-3xl text-neutral-950 font-normal mb-2">
                  {active.name}
                </h3>
                <p className="font-sans text-xs text-neutral-600 leading-relaxed mb-6">
                  {active.summary}
                </p>
              </div>
            </div>

            {/* Performance Gauges */}
            <div className="space-y-4 p-6 sm:p-8 pt-5 border-t border-neutral-200">
              <div>
                <div className="flex items-center justify-between text-[10px] font-sans uppercase tracking-[0.2em] mb-1.5">
                  <span className="text-neutral-500">Skin Longevity</span>
                  <span className="text-neutral-950 font-semibold">{active.longevity}</span>
                </div>
                <div className="w-full h-[2px] bg-neutral-200">
                  <div
                    className="h-full bg-neutral-950 transition-all duration-500"
                    style={{ width: `${active.longevityPct}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between text-[10px] font-sans uppercase tracking-[0.2em] mb-1.5">
                  <span className="text-neutral-500">Sillage &amp; Projection</span>
                  <span className="text-neutral-950 font-semibold">{active.sillage}</span>
                </div>
                <div className="w-full h-[2px] bg-neutral-200">
                  <div
                    className="h-full bg-neutral-950 transition-all duration-500"
                    style={{ width: `${active.sillagePct}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT: Three-Act Olfactory Pyramid */}
          <div className="lg:col-span-7 flex flex-col justify-between rounded-3xl border border-[#08090B]/12 bg-white text-[#08090B] p-6 sm:p-10 shadow-[0_12px_40px_rgba(8,9,11,0.06)]">
            <div>
              <div className="flex items-center justify-between pb-5 mb-6 border-b border-neutral-150">
                <span className="text-[10px] font-sans uppercase tracking-[0.28em] text-neutral-400 font-medium">
                  OLFACTORY PYRAMID • {active.concentration}
                </span>
                <span className="font-serif text-xl text-neutral-950">
                  ₹{active.price.toLocaleString('en-IN')}
                </span>
              </div>

              <div className="divide-y divide-neutral-150">
                {active.pyramid.map((layer, index) => (
                  <div key={layer.tier} className="py-6 first:pt-2 last:pb-2">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 mb-3">
                      <div className="flex items-center gap-3">
                        <span className="font-serif text-lg text-neutral-300 font-light">
                          0{index + 1}
                        </span>
                        <span className="text-[11px] font-sans uppercase tracking-[0.24em] text-neutral-950 font-semibold">
                          {layer.tier}
                        </span>
                      </div>
                      <span className="text-[10px] font-sans uppercase tracking-[0.18em] text-neutral-400">
                        Evolution: {layer.window}
                      </span>
                    </div>

                    {/* Note Chips */}
                    <div className="flex flex-wrap gap-2 mb-2.5">
                      {layer.notes.map((note) => (
                        <span
                          key={note}
                          className="px-3 py-1.5 bg-[#FBFBFA] border border-neutral-200 text-xs font-sans text-neutral-800"
                        >
                          {note}
                        </span>
                      ))}
                    </div>

                    <p className="font-sans text-xs text-neutral-500 leading-relaxed">
                      {layer.impression}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Bottom Actions */}
            <div className="pt-8 mt-6 border-t border-neutral-200 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <button
                type="button"
                onClick={handleReserve}
                className="flex-1 py-4 px-6 bg-neutral-950 text-white text-[11px] font-sans uppercase tracking-[0.22em] font-medium hover:bg-neutral-800 transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                {added ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    <span>Added to Your Bag</span>
                  </>
                ) : (
                  <>
                    <ShoppingBag className="w-3.5 h-3.5" />
                    <span>Reserve {active.name} — ₹{active.price.toLocaleString('en-IN')}</span>
                  </>
                )}
              </button>

              <Link
                href={`/product/${active.slug}`}
                className="py-4 px-7 border border-neutral-300 text-neutral-900 text-[11px] font-sans uppercase tracking-[0.2em] font-medium hover:border-black transition-colors flex items-center justify-center gap-2"
              >
                <span>Full Dossier</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
};

export default OlfactoryArchitectureSection;
