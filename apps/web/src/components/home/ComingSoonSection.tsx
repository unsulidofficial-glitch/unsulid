import React from 'react';
import Link from 'next/link';
import { Lock } from 'lucide-react';
import Container from '@/components/ui/Container';
import TiltCard from '@/components/motion/TiltCard';
import { PRIVATE_VAULT_UPCOMING } from '@/data/products';
import { cn } from '@/lib/utils';

export interface ComingSoonSectionProps {
  className?: string;
}

export const ComingSoonSection: React.FC<ComingSoonSectionProps> = ({ className }) => {
  return (
    <section
      aria-label="The Private Vault"
      className={cn(
        'w-full py-16 sm:py-24 bg-[#FAF8F3] text-[#08090B] border-b border-[#08090B]/10 relative overflow-hidden',
        className
      )}
    >
      <Container className="relative z-10">
        <div data-reveal="" className="max-w-xl mx-auto text-center mb-12 sm:mb-16">
          <span className="inline-flex items-center gap-2 text-[10px] sm:text-[11px] font-mono uppercase tracking-[0.28em] text-[#08090B]/60 font-semibold mb-3">
            <span className="w-2 h-2 rounded-full bg-[#CDF22B] animate-unsulid-dot" />
            <span>THE PRIVATE VAULT</span>
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl text-[#08090B] font-semibold tracking-tight mb-4">
            Upcoming Releases (Unpublished)
            <span className="inline-block w-2 h-2 rounded-full bg-[#CDF22B] ml-1.5" />
          </h2>
          <p className="font-sans text-xs sm:text-sm text-[#08090B]/65 leading-relaxed max-w-md mx-auto">
            Three future editions are currently planned under {PRIVATE_VAULT_UPCOMING.collectionName} and remain unpublished until official release.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 max-w-5xl mx-auto">
          {PRIVATE_VAULT_UPCOMING.editions.map((edition, index) => (
            <TiltCard
              key={edition}
              data-reveal=""
              data-cursor-label="VAULT"
              style={{ transitionDelay: `${index * 95}ms` }}
              maxTilt={5}
              glowColor="rgba(205, 242, 43, 0.16)"
              className="group p-7 sm:p-8 rounded-3xl border border-[#08090B] bg-[#08090B] text-[#FAF8F3] flex flex-col justify-between shadow-2xl hover:shadow-[0_26px_70px_rgba(8,9,11,0.42)]"
            >
              <div>
                <div className="flex items-center justify-between mb-6">
                  <span className="text-[9px] font-mono uppercase tracking-[0.24em] text-[#CDF22B] flex items-center gap-1.5">
                    <Lock className="w-3 h-3 text-[#CDF22B] transition-transform duration-300 group-hover:scale-110" />
                    VAULT EDITION 0{index + 1}
                  </span>
                  <span className="text-[9px] font-mono uppercase tracking-[0.18em] px-2.5 py-0.5 rounded-full bg-[#CDF22B] text-[#08090B] font-bold">
                    UNPUBLISHED
                  </span>
                </div>

                <h3 className="font-serif text-2xl text-white font-semibold tracking-tight mb-2">
                  {edition}
                </h3>
                <p className="font-sans text-xs text-white/70 leading-relaxed mb-6">
                  Part of UNSULID&apos;s forthcoming {PRIVATE_VAULT_UPCOMING.collectionName}. Official composition and launch pricing will be announced upon release.
                </p>
              </div>

              <div className="pt-4 border-t border-white/10 flex items-center justify-between">
                <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-white/50">
                  Coming Soon
                </span>
                <Link
                  href="/#newsletter"
                  className="text-[11px] font-mono text-[#CDF22B] font-semibold uppercase tracking-wider hover:underline transition-transform duration-300 group-hover:translate-x-0.5"
                >
                  Notify Me
                </Link>
              </div>
            </TiltCard>
          ))}
        </div>
      </Container>
    </section>
  );
};

export default ComingSoonSection;
