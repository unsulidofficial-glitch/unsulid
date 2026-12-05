'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, ShoppingBag, Check } from 'lucide-react';
import Container from '@/components/ui/Container';
import TiltCard from '@/components/motion/TiltCard';
import { useCart } from '@/context/CartContext';
import { cn } from '@/lib/utils';

type FlaconKey = 'high-class' | 'black';

interface EdpProfile {
  slug: FlaconKey;
  code: string;
  name: string;
  tagline: string;
  price: number;
  image: string;
  concentration: string;
  volume: string;
  wearWindow: string;
  bottleStyle: string;
  moodLabel: string;
  summary: string;
  highlights: {
    label: string;
    value: string;
    detail: string;
  }[];
}

const profiles: Record<FlaconKey, EdpProfile> = {
  'high-class': {
    slug: 'high-class',
    code: 'EDP-01',
    name: 'HIGH CLASS',
    tagline: 'Everyday Eau de Parfum • Daytime Presence',
    price: 1499,
    image: '/images/products/high-class-quiet-luxury.jpg',
    concentration: 'Eau de Parfum (EDP)',
    volume: '50 ml',
    wearWindow: 'Daytime • Office • College • Daily Routine',
    bottleStyle: 'Frosted translucent glass flacon with matte black cap & ivory UN label',
    moodLabel: 'Daytime Composure & Workplace Clarity',
    summary:
      'Designed as your everyday Eau de Parfum signature—clean, balanced, and composed for structured workdays, lectures, meetings, and daytime outings across India.',
    highlights: [
      {
        label: 'CONCENTRATION',
        value: 'Eau de Parfum (EDP)',
        detail: 'Formulated for reliable daytime wear without feeling heavy in enclosed rooms.',
      },
      {
        label: 'PRIMARY OCCASIONS',
        value: 'Office, College & Daily Wear',
        detail: 'Built to pair smoothly with formal tailoring, campus attire, and smart casual looks.',
      },
      {
        label: 'BOTTLE & PRICING',
        value: '50 ml Bottle • ₹1,499',
        detail: 'Shipped pan-India with free express delivery on orders above ₹999.',
      },
    ],
  },
  black: {
    slug: 'black',
    code: 'EDP-02',
    name: 'BLACK',
    tagline: 'Evening Eau de Parfum • Nocturnal Presence',
    price: 1699,
    image: '/images/products/black-quiet-luxury.jpg',
    concentration: 'Eau de Parfum (EDP)',
    volume: '50 ml',
    wearWindow: 'Evening • Parties • Celebrations • Nightlife',
    bottleStyle: 'Dark smoked obsidian glass flacon with matte black cap & monochrome UN label',
    moodLabel: 'Evening Occasions & Confident Entrances',
    summary:
      'Crafted as the nocturnal counterpart to HIGH CLASS—focused on rich evening poise for parties, weddings, dinners, and after-hours social events.',
    highlights: [
      {
        label: 'CONCENTRATION',
        value: 'Eau de Parfum (EDP)',
        detail: 'Built with a confident evening profile suited to cool nights and social venues.',
      },
      {
        label: 'PRIMARY OCCASIONS',
        value: 'Parties, Celebrations & Nightlife',
        detail: 'Follows daytime HIGH CLASS seamlessly when evening invitations begin.',
      },
      {
        label: 'BOTTLE & PRICING',
        value: '50 ml Bottle • ₹1,699',
        detail: 'Available individually or paired with HIGH CLASS in The Inaugural Duet for ₹2,599.',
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
      size: '50 ml Eau de Parfum',
      quantity: 1,
      pricePlaceholder: `₹${active.price.toLocaleString('en-IN')}`,
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
  };

  return (
    <section
      aria-label="Signature Eau de Parfum Comparison"
      className={cn(
        'w-full py-16 sm:py-24 bg-[#FAF8F3] text-[#08090B] border-b border-[#08090B]/10',
        className
      )}
    >
      <Container>
        <div
          data-reveal=""
          className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-12 sm:mb-16"
        >
          <div className="max-w-xl">
            <div className="flex items-center gap-2 mb-2.5">
              <span className="w-2 h-2 rounded-full bg-[#CDF22B] animate-unsulid-dot" />
              <span className="text-[10px] sm:text-[11px] font-mono uppercase tracking-[0.28em] text-[#08090B]/60 font-semibold">
                EAU DE PARFUM WARDROBE
              </span>
            </div>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-[2.75rem] text-[#08090B] font-semibold tracking-tight">
              Compare HIGH CLASS &amp; BLACK
              <span className="inline-block w-2.5 h-2.5 rounded-full bg-[#CDF22B] ml-1.5" />
            </h2>
            <p className="font-sans text-xs sm:text-sm text-[#08090B]/65 leading-relaxed mt-3">
              Inspect verified specifications for both active 50 ml Eau de Parfum expressions — choose the edition tailored to your schedule, or pair both in The Inaugural Duet.
            </p>
          </div>

          <div className="inline-flex rounded-full border border-[#08090B]/15 bg-white p-1 self-start lg:self-end shadow-sm">
            {(['high-class', 'black'] as FlaconKey[]).map((key) => {
              const item = profiles[key];
              const isSelected = activeKey === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setActiveKey(key)}
                  className={cn(
                    'px-5 sm:px-6 py-2.5 rounded-full text-left transition-all duration-300 cursor-pointer active:scale-95',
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

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          <TiltCard
            data-reveal="left"
            data-cursor-label="FLACON"
            maxTilt={4}
            className="group lg:col-span-5 flex flex-col justify-between bg-white text-[#08090B] rounded-3xl border border-[#08090B]/12 hover:border-[#08090B]/40 overflow-hidden shadow-[0_12px_40px_rgba(8,9,11,0.06)] hover:shadow-[0_24px_65px_rgba(8,9,11,0.12)]"
          >
            <div>
              <div className="relative w-full aspect-[4/4.5] bg-[#08090B] overflow-hidden">
                <Image
                  key={active.slug}
                  src={active.image}
                  alt={`UNSULID ${active.name} 50ml Eau de Parfum Bottle`}
                  fill
                  sizes="(max-width: 1024px) 100vw, 40vw"
                  className="object-cover object-center w-full h-full transition-transform duration-700 ease-out group-hover:scale-105"
                />
                <div className="absolute top-3 left-3 bg-[#FAF8F3]/95 backdrop-blur-sm px-2.5 py-1 rounded-full border border-[#08090B]/15">
                  <span className="text-[9px] font-mono uppercase tracking-[0.2em] text-[#08090B] font-semibold">
                    {active.code} • 50 ML EDP
                  </span>
                </div>
              </div>

              <div className="p-6 sm:p-8">
                <span className="text-[9.5px] font-sans uppercase tracking-[0.25em] text-neutral-400 block mb-1">
                  {active.moodLabel}
                </span>
                <h3 className="font-serif text-2xl sm:text-3xl text-neutral-950 font-normal mb-2">
                  {active.name}
                </h3>
                <p className="font-sans text-xs text-neutral-600 leading-relaxed mb-4">
                  {active.summary}
                </p>
                <div className="pt-4 border-t border-neutral-200 space-y-2 text-[11px] font-sans text-neutral-700">
                  <div className="flex justify-between gap-2">
                    <span className="text-neutral-500">Recommended Wear</span>
                    <span className="font-medium text-right">{active.wearWindow}</span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-neutral-500">Bottle Design</span>
                    <span className="font-medium text-right max-w-[60%]">{active.bottleStyle}</span>
                  </div>
                </div>
              </div>
            </div>
          </TiltCard>

          <TiltCard
            data-reveal="right"
            maxTilt={3}
            glowColor="rgba(205, 242, 43, 0.14)"
            className="lg:col-span-7 flex flex-col justify-between bg-[#08090B] text-[#FAF8F3] rounded-3xl border border-[#08090B] p-6 sm:p-10 shadow-2xl"
          >
            <div className="space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-white/15">
                <span className="text-[10px] font-mono uppercase tracking-[0.24em] text-[#CDF22B] font-semibold">
                  {active.concentration} • {active.volume}
                </span>
                <span className="font-serif text-2xl text-white">
                  ₹{active.price.toLocaleString('en-IN')}
                </span>
              </div>

              <div className="space-y-4">
                {active.highlights.map((item) => (
                  <div
                    key={item.label}
                    className="p-5 rounded-2xl bg-white/[0.04] border border-white/10 hover:bg-white/[0.08] hover:border-[#CDF22B]/30 transition-all duration-300"
                  >
                    <span className="text-[9px] font-mono uppercase tracking-[0.22em] text-[#CDF22B] block mb-1">
                      {item.label}
                    </span>
                    <h4 className="font-serif text-xl text-white mb-1">{item.value}</h4>
                    <p className="font-sans text-xs text-white/70 leading-relaxed">{item.detail}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-6 mt-6 border-t border-white/15 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <button
                type="button"
                onClick={handleReserve}
                className="luxury-sheen-btn flex-1 py-3.5 px-6 rounded-full bg-[#CDF22B] text-[#08090B] font-mono text-xs uppercase tracking-[0.18em] font-bold hover:bg-[#d8f653] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer active:scale-95"
              >
                {added ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span>Added to Bag</span>
                  </>
                ) : (
                  <>
                    <ShoppingBag className="w-4 h-4" />
                    <span>Add {active.name} (₹{active.price.toLocaleString('en-IN')})</span>
                  </>
                )}
              </button>

              <Link
                href={`/product/${active.slug}`}
                className="py-3.5 px-6 rounded-full border border-white/25 text-white font-mono text-xs uppercase tracking-[0.18em] font-semibold hover:bg-white hover:text-[#08090B] transition-colors inline-flex items-center justify-center gap-2 active:scale-95"
              >
                <span>Inspect Flacon</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </TiltCard>
        </div>
      </Container>
    </section>
  );
};

export default OlfactoryArchitectureSection;
