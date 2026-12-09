import React from 'react';
import Container from '@/components/ui/Container';
import TiltCard from '@/components/motion/TiltCard';
import { cn } from '@/lib/utils';

export interface CraftsmanshipPillar {
  number: string;
  title: string;
  subtitle: string;
  description: string;
}

const craftsmanshipPillars: CraftsmanshipPillar[] = [
  {
    number: '01',
    title: 'Eau de Parfum Focus',
    subtitle: '50 ml Launch Format',
    description:
      'Every active UNSULID release is offered in Eau de Parfum (EDP) strength, thoughtfully balanced for daily schedules and evening events across India.',
  },
  {
    number: '02',
    title: 'Architectural Flacons',
    subtitle: 'Frosted & Obsidian Glass',
    description:
      'Minimalist rectangular glass bottles topped with weighted matte caps, crisp typography, and fine-mist atomizers built for everyday vanity display.',
  },
  {
    number: '03',
    title: 'Direct Indian Pricing',
    subtitle: 'No Retail Markups',
    description:
      'HIGH CLASS (₹1,499), BLACK (₹1,699), and The Inaugural Duet (₹2,599 for 2 bottles) ship directly from our Surat hub with free delivery over ₹999.',
  },
];

export interface ValuePropositionProps {
  className?: string;
}

export const ValueProposition: React.FC<ValuePropositionProps> = ({ className }) => {
  return (
    <section
      aria-label="Atelier Craftsmanship"
      className={cn(
        'w-full py-16 sm:py-24 bg-[#FAF8F3] text-[#08090B] border-b border-[#08090B]/10',
        className
      )}
    >
      <Container>
        {/* Section Header */}
        <div
          data-reveal=""
          className="max-w-2xl mx-auto text-center mb-14 sm:mb-20"
        >
          <span className="inline-flex items-center gap-2 text-[10px] sm:text-[11px] font-mono uppercase tracking-[0.28em] text-[#08090B]/60 font-semibold mb-3">
            <span className="w-2 h-2 rounded-full bg-[#08090B] animate-unsulid-dot" />
            <span>MAISON PHILOSOPHY &amp; CRAFTSMANSHIP</span>
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl text-[#08090B] font-semibold tracking-tight mb-4">
            The Three Pillars of Haute Parfumerie
            <span className="inline-block w-2 h-2 rounded-full bg-[#08090B] ml-1.5" />
          </h2>
          <p className="font-sans text-xs sm:text-sm text-[#08090B]/65 leading-relaxed max-w-lg mx-auto">
            Every flacon leaving our atelier is formulated without compromise, blending classical compounding disciplines with contemporary olfactory silhouettes.
          </p>
        </div>

        {/* 3 Pillars — 60% Ivory Cards with Center Midnight Black Highlight & Neon Lime Tags */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
          {craftsmanshipPillars.map((pillar, idx) => {
            const isCenterHighlight = idx === 1;
            return (
              <TiltCard
                key={pillar.number}
                data-reveal=""
                data-cursor-label={pillar.number}
                style={{ transitionDelay: `${idx * 95}ms` }}
                maxTilt={5}
                className={cn(
                  'group flex flex-col items-start p-7 sm:p-8 rounded-3xl border transition-all duration-300',
                  isCenterHighlight
                    ? 'bg-[#08090B] text-[#FAF8F3] border-[#08090B] shadow-2xl hover:shadow-[0_26px_70px_rgba(8,9,11,0.4)]'
                    : 'bg-white text-[#08090B] border-[#08090B]/12 hover:border-[#08090B]/40 shadow-[0_8px_28px_rgba(8,9,11,0.04)] hover:shadow-[0_22px_55px_rgba(8,9,11,0.1)]'
                )}
              >
                <span
                  className={cn(
                    'inline-flex items-center justify-center px-2.5 py-0.5 rounded-full font-mono text-[11px] font-bold mb-4 transition-transform duration-300 group-hover:scale-105',
                    isCenterHighlight
                      ? 'bg-[#FAF8F3] text-[#08090B]'
                      : 'bg-[#08090B] text-[#FAF8F3]'
                  )}
                >
                  {pillar.number}
                </span>
                <h3
                  className={cn(
                    'font-serif text-xl sm:text-2xl font-semibold tracking-tight mb-1',
                    isCenterHighlight ? 'text-[#FAF8F3]' : 'text-[#08090B]'
                  )}
                >
                  {pillar.title}
                </h3>
                <span
                  className={cn(
                    'text-[10px] font-mono uppercase tracking-[0.2em] font-semibold mb-4 block',
                    isCenterHighlight ? 'text-[#FAF8F3]/75' : 'text-[#08090B]/55'
                  )}
                >
                  {pillar.subtitle}
                </span>
                <p
                  className={cn(
                    'font-sans text-xs sm:text-[13px] leading-relaxed',
                    isCenterHighlight ? 'text-[#FAF8F3]/75' : 'text-[#08090B]/70'
                  )}
                >
                  {pillar.description}
                </p>
              </TiltCard>
            );
          })}
        </div>
      </Container>
    </section>
  );
};

export default ValueProposition;
