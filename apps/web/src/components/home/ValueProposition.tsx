import React from 'react';
import Container from '@/components/ui/Container';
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
    title: '30% Extrait Concentration',
    subtitle: 'Macerated For 60 Days',
    description:
      'Compounded at pure Extrait de Parfum strength. Macerated extensively in temperature-controlled glass carboys to allow rich amber, woods, and top resins to fuse seamlessly into a persistent, second-skin sillage.',
  },
  {
    number: '02',
    title: 'Architectural Flacon',
    subtitle: 'Optical-Grade Weighted Glass',
    description:
      'Engineered with tactile permanence: heavy crystalline glass, an invisible dip tube, weighted magnetic closure, and a French micro-crimp pump that disperses an ultra-fine atmospheric mist.',
  },
  {
    number: '03',
    title: 'Clean Olfactory Formulation',
    subtitle: 'Grasse & Italian Extracts',
    description:
      'Crafted strictly with IFRA-certified botanical essences, cruelty-free synthetic ambers, and clean fixatives. Formulated entirely without phthalates, synthetic colorants, or heavy stabilizers.',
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
        'w-full py-16 sm:py-24 bg-[#FFFFFF] border-b border-[#EAEAEA]',
        className
      )}
    >
      <Container>
        {/* Section Header */}
        <div className="max-w-2xl mx-auto text-center mb-14 sm:mb-20">
          <span className="text-[10px] sm:text-[11px] font-sans uppercase tracking-[0.32em] text-neutral-400 font-medium block mb-3">
            MAISON PHILOSOPHY & CRAFTSMANSHIP
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl text-neutral-950 font-normal tracking-tight mb-4">
            The Three Pillars of Haute Parfumerie.
          </h2>
          <div className="w-10 h-[1px] bg-neutral-300 mx-auto mb-5" />
          <p className="font-sans text-xs sm:text-sm text-neutral-500 leading-relaxed max-w-lg mx-auto">
            Every flacon leaving our atelier is formulated without compromise, blending classical compounding disciplines with contemporary olfactory silhouettes.
          </p>
        </div>

        {/* 3 Architectural Columns with Hairline Borders */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-12 divide-y md:divide-y-0 md:divide-x divide-neutral-150">
          {craftsmanshipPillars.map((pillar, idx) => (
            <div
              key={pillar.number}
              className={cn(
                'flex flex-col items-start pt-8 md:pt-0',
                idx > 0 && 'md:pl-8 lg:pl-12'
              )}
            >
              <span className="font-serif text-2xl text-neutral-300 font-light mb-4 block">
                {pillar.number}
              </span>
              <h3 className="font-serif text-xl sm:text-2xl text-neutral-900 font-normal tracking-tight mb-1">
                {pillar.title}
              </h3>
              <span className="text-[10px] font-sans uppercase tracking-[0.22em] text-neutral-400 font-semibold mb-4 block">
                {pillar.subtitle}
              </span>
              <p className="font-sans text-xs sm:text-[13px] text-neutral-600 leading-relaxed">
                {pillar.description}
              </p>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
};

export default ValueProposition;
