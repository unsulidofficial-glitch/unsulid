import React from 'react';
import Link from 'next/link';
import { ArrowRight, Sparkles } from 'lucide-react';
import Container from '@/components/ui/Container';
import { cn } from '@/lib/utils';

export interface CollectionRealm {
  id: string;
  numeral: string;
  family: string;
  title: string;
  accords: string;
  signature: string;
  href: string;
  bgTone: string;
}

const olfactoryRealms: CollectionRealm[] = [
  {
    id: 'woody',
    numeral: 'I',
    family: 'FAMILLE BOISÉE',
    title: 'Woody & Resinous',
    accords: 'Atlas Cedar • Smoked Birch • Dry Vetiver • Aged Patchouli',
    signature: 'Featured in: BLACK',
    href: '/collections/mens',
    bgTone: 'bg-[#F6F5F3]',
  },
  {
    id: 'floral',
    numeral: 'II',
    family: 'FAMILLE FLORALE',
    title: 'Luminous Aromatics',
    accords: 'French Lavender • Italian Bergamot • Pink Pepper • Clary Sage',
    signature: 'Featured in: HIGH CLASS',
    href: '/collections/womens',
    bgTone: 'bg-[#F9F8F6]',
  },
  {
    id: 'amber',
    numeral: 'III',
    family: 'FAMILLE AMBRÉE',
    title: 'Warm Ambers & Spices',
    accords: 'White Ambergris • Bourbon Vanilla • Golden Benzoin • Truffle',
    signature: 'Featured in: THE DUET',
    href: '/collections/unisex',
    bgTone: 'bg-[#F5F4F1]',
  },
  {
    id: 'extraits',
    numeral: 'IV',
    family: 'HAUTE CONCENTRATION',
    title: 'The 30% Extraits',
    accords: 'Micro-Batch Maceration • Pure Perfume Oils • French Atomizers',
    signature: 'The Inaugural Release',
    href: '/collections/new',
    bgTone: 'bg-[#F2F1EE]',
  },
];

export interface CollectionsSectionProps {
  className?: string;
}

export const CollectionsSection: React.FC<CollectionsSectionProps> = ({ className }) => {
  return (
    <section
      aria-label="Explore Olfactory Families"
      className={cn('w-full py-16 sm:py-24 bg-[#FAF8F3] text-[#08090B] border-b border-[#08090B]/10', className)}
    >
      <Container>
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12 sm:mb-16">
          <div>
            <div className="flex items-center gap-2 mb-2.5">
              <span className="w-2 h-2 rounded-full bg-[#CDF22B]" />
              <span className="text-[10px] sm:text-[11px] font-mono uppercase tracking-[0.28em] text-[#08090B]/60 font-semibold">
                THE OLFACTORY FAMILIES
              </span>
            </div>
            <h2 className="font-serif text-3xl sm:text-4xl text-[#08090B] font-semibold tracking-tight">
              Curated Fragrance Families
              <span className="inline-block w-2 h-2 rounded-full bg-[#CDF22B] ml-1.5" />
            </h2>
          </div>

          <Link
            href="/collections"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-[#08090B]/25 text-[11px] font-mono uppercase tracking-[0.18em] font-semibold text-[#08090B] hover:bg-[#08090B] hover:text-[#FAF8F3] transition-all"
          >
            <span>Explore All Archives</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* 4 Accord Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 w-full">
          {olfactoryRealms.map((realm) => (
            <Link
              key={realm.id}
              href={realm.href}
              className="group relative p-7 sm:p-8 rounded-3xl flex flex-col justify-between bg-white text-[#08090B] border border-[#08090B]/12 hover:bg-[#08090B] hover:text-[#FAF8F3] transition-all duration-500 shadow-[0_8px_28px_rgba(8,9,11,0.04)]"
            >
              <div>
                <div className="flex items-center justify-between mb-8">
                  <span className="font-serif text-2xl text-neutral-400 font-light group-hover:text-neutral-900 transition-colors">
                    {realm.numeral}
                  </span>
                  <span className="text-[8.5px] font-sans uppercase tracking-[0.24em] text-neutral-400 font-semibold">
                    {realm.family}
                  </span>
                </div>

                <h3 className="font-serif text-xl sm:text-2xl text-neutral-950 font-normal tracking-tight mb-3 group-hover:text-black transition-colors">
                  {realm.title}
                </h3>

                <p className="font-sans text-[11px] text-neutral-600 leading-relaxed mb-6">
                  {realm.accords}
                </p>
              </div>

              <div className="pt-4 border-t border-neutral-200/60 flex items-center justify-between">
                <span className="text-[9.5px] font-sans uppercase tracking-[0.18em] text-neutral-500 font-medium">
                  {realm.signature}
                </span>
                <ArrowRight className="w-3.5 h-3.5 text-neutral-400 group-hover:text-black group-hover:translate-x-1 transition-all" />
              </div>
            </Link>
          ))}
        </div>
      </Container>
    </section>
  );
};

export default CollectionsSection;
