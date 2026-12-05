import React from 'react';
import Link from 'next/link';
import { ArrowRight, Sparkles } from 'lucide-react';
import Container from '@/components/ui/Container';
import TiltCard from '@/components/motion/TiltCard';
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
    id: 'mens',
    numeral: 'I',
    family: 'DAY & NIGHT EDIT',
    title: "Men's Perfumes",
    accords: 'Confident Eau de Parfum selections for boardrooms, college, and evening presence.',
    signature: 'Explore Men’s Edit',
    href: '/collections/mens',
    bgTone: 'bg-[#F6F5F3]',
  },
  {
    id: 'womens',
    numeral: 'II',
    family: 'SIGNATURE EDIT',
    title: "Women's Perfumes",
    accords: 'Sophisticated everyday and evening Eau de Parfum options suited to modern Indian styles.',
    signature: 'Explore Women’s Edit',
    href: '/collections/womens',
    bgTone: 'bg-[#F9F8F6]',
  },
  {
    id: 'unisex',
    numeral: 'III',
    family: 'WARDROBE DUET',
    title: 'Unisex & The Duet',
    accords: 'Pair HIGH CLASS (₹1,499) + BLACK (₹1,699) together as two full-size bottles for ₹2,599.',
    signature: '2 Bottles • ₹2,599',
    href: '/collections/unisex',
    bgTone: 'bg-[#F5F4F1]',
  },
  {
    id: 'new',
    numeral: 'IV',
    family: 'INAUGURAL LAUNCH',
    title: 'Eau de Parfum Releases',
    accords: 'Explore active 50 ml EDP releases alongside an early preview of The Private Vault.',
    signature: 'Active Releases',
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
        <div data-reveal="" className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12 sm:mb-16">
          <div>
            <div className="flex items-center gap-2 mb-2.5">
              <span className="w-2 h-2 rounded-full bg-[#CDF22B] animate-unsulid-dot" />
              <span className="text-[10px] sm:text-[11px] font-mono uppercase tracking-[0.28em] text-[#08090B]/60 font-semibold">
                THE OLFACTORY FAMILIES
              </span>
            </div>
            <h2 className="font-serif text-3xl sm:text-4xl text-[#08090B] font-semibold tracking-tight">
              Curated Fragrance Families
              <span className="inline-block w-2 h-2 rounded-full bg-[#CDF22B] ml-1.5 animate-unsulid-dot" />
            </h2>
          </div>

          <Link
            href="/collections"
            className="luxury-sheen-btn inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-[#08090B]/25 text-[11px] font-mono uppercase tracking-[0.18em] font-semibold text-[#08090B] hover:bg-[#08090B] hover:text-[#FAF8F3] transition-all"
          >
            <span>Explore All Archives</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* 4 Accord Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 w-full">
          {olfactoryRealms.map((realm, idx) => (
            <TiltCard
              key={realm.id}
              maxTilt={5}
              data-reveal=""
              style={{ transitionDelay: `${idx * 80}ms` }}
              data-cursor-label="OPEN"
              className="rounded-3xl"
            >
              <Link
                href={realm.href}
                className="group relative p-7 sm:p-8 rounded-3xl h-full flex flex-col justify-between bg-white text-[#08090B] border border-[#08090B]/12 hover:bg-[#08090B] hover:text-[#FAF8F3] transition-all duration-500 shadow-[0_8px_28px_rgba(8,9,11,0.04)] hover:shadow-[0_22px_45px_rgba(8,9,11,0.16)]"
              >
                <div>
                  <div className="flex items-center justify-between mb-8">
                    <span className="font-serif text-2xl text-neutral-400 font-light group-hover:text-[#CDF22B] transition-colors">
                      {realm.numeral}
                    </span>
                    <span className="text-[8.5px] font-sans uppercase tracking-[0.24em] text-neutral-400 group-hover:text-white/60 font-semibold transition-colors">
                      {realm.family}
                    </span>
                  </div>

                  <h3 className="font-serif text-xl sm:text-2xl text-neutral-950 font-normal tracking-tight mb-3 group-hover:text-white transition-colors">
                    {realm.title}
                  </h3>

                  <p className="font-sans text-[11px] text-neutral-600 group-hover:text-white/75 leading-relaxed mb-6 transition-colors">
                    {realm.accords}
                  </p>
                </div>

                <div className="pt-4 border-t border-neutral-200/60 group-hover:border-white/15 flex items-center justify-between transition-colors">
                  <span className="text-[9.5px] font-sans uppercase tracking-[0.18em] text-neutral-500 group-hover:text-white/80 font-medium transition-colors">
                    {realm.signature}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 text-neutral-400 group-hover:text-[#CDF22B] group-hover:translate-x-1 transition-all" />
                </div>
              </Link>
            </TiltCard>
          ))}
        </div>
      </Container>
    </section>
  );
};

export default CollectionsSection;
