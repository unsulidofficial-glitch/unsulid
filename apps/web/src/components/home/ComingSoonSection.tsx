import React from 'react';
import { Lock, Bell } from 'lucide-react';
import Container from '@/components/ui/Container';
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
        <div className="max-w-xl mx-auto text-center mb-12 sm:mb-16">
          <span className="inline-flex items-center gap-2 text-[10px] sm:text-[11px] font-mono uppercase tracking-[0.28em] text-[#08090B]/60 font-semibold mb-3">
            <span className="w-2 h-2 rounded-full bg-[#CDF22B]" />
            <span>THE PRIVATE VAULT</span>
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl text-[#08090B] font-semibold tracking-tight mb-4">
            Forthcoming Olfactory Archives
            <span className="inline-block w-2 h-2 rounded-full bg-[#CDF22B] ml-1.5" />
          </h2>
          <p className="font-sans text-xs sm:text-sm text-[#08090B]/65 leading-relaxed max-w-md mx-auto">
            Currently in prolonged maturation within our atelier. Limited allocations will open exclusively to the private circle.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8 max-w-4xl mx-auto">
          {/* Vault Flacon 01 — Midnight Black Archive Card */}
          <div className="p-8 rounded-3xl border border-[#08090B] bg-[#08090B] text-[#FAF8F3] flex flex-col justify-between shadow-2xl">
            <div>
              <div className="flex items-center justify-between mb-6">
                <span className="text-[9px] font-mono uppercase tracking-[0.24em] text-[#CDF22B] flex items-center gap-1.5">
                  <Lock className="w-3 h-3 text-[#CDF22B]" />
                  ARCHIVE EXT-03
                </span>
                <span className="text-[9px] font-mono uppercase tracking-[0.2em] px-2.5 py-0.5 rounded-full bg-[#CDF22B] text-[#08090B] font-bold">
                  FALL MATURATION
                </span>
              </div>

              <h3 className="font-serif text-2xl text-white font-semibold tracking-tight mb-2">
                AMBRE IMPÉRIAL
              </h3>
              <p className="font-sans text-xs text-white/70 leading-relaxed mb-6">
                A sumptuous meditation on golden benzoin resin, smoked labdanum, and velvety Madagascar vanilla pod.
              </p>
            </div>

            <div className="pt-4 border-t border-white/10 flex items-center justify-between">
              <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-white/50">
                Extrait • 50ml
              </span>
              <span className="text-[11px] font-mono text-[#CDF22B] font-semibold uppercase tracking-wider">
                Private Preview Soon
              </span>
            </div>
          </div>

          {/* Vault Flacon 02 — Midnight Black Archive Card */}
          <div className="p-8 rounded-3xl border border-[#08090B] bg-[#08090B] text-[#FAF8F3] flex flex-col justify-between shadow-2xl">
            <div>
              <div className="flex items-center justify-between mb-6">
                <span className="text-[9px] font-mono uppercase tracking-[0.24em] text-[#CDF22B] flex items-center gap-1.5">
                  <Lock className="w-3 h-3 text-[#CDF22B]" />
                  ARCHIVE EXT-04
                </span>
                <span className="text-[9px] font-mono uppercase tracking-[0.2em] px-2.5 py-0.5 rounded-full bg-[#CDF22B] text-[#08090B] font-bold">
                  WINTER RELEASE
                </span>
              </div>

              <h3 className="font-serif text-2xl text-white font-semibold tracking-tight mb-2">
                BOIS SACRÉ
              </h3>
              <p className="font-sans text-xs text-white/70 leading-relaxed mb-6">
                A sacred, austere composition of Japanese Hinoki wood, dry papyrus leaves, and white incense smoke.
              </p>
            </div>

            <div className="pt-4 border-t border-white/10 flex items-center justify-between">
              <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-white/50">
                Extrait • 50ml
              </span>
              <span className="text-[11px] font-mono text-[#CDF22B] font-semibold uppercase tracking-wider">
                Private Preview Soon
              </span>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
};

export default ComingSoonSection;
