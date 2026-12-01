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
        'w-full py-16 sm:py-24 bg-[#0C0C0C] text-white border-b border-neutral-800 relative overflow-hidden',
        className
      )}
    >
      <Container className="relative z-10">
        <div className="max-w-xl mx-auto text-center mb-12 sm:mb-16">
          <span className="text-[10px] sm:text-[11px] font-sans uppercase tracking-[0.32em] text-neutral-400 font-medium block mb-3">
            THE PRIVATE VAULT
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl text-white font-normal tracking-tight mb-4">
            Forthcoming Olfactory Archives.
          </h2>
          <div className="w-10 h-[1px] bg-neutral-700 mx-auto mb-4" />
          <p className="font-sans text-xs sm:text-sm text-neutral-400 leading-relaxed max-w-md mx-auto">
            Currently in prolonged maturation within our atelier. Limited allocations will open exclusively to the private circle.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8 max-w-4xl mx-auto">
          {/* Vault Flacon 01 */}
          <div className="p-8 border border-neutral-800 bg-neutral-900/60 backdrop-blur-sm flex flex-col justify-between hover:border-neutral-600 transition-colors">
            <div>
              <div className="flex items-center justify-between mb-6">
                <span className="text-[9px] font-sans uppercase tracking-[0.24em] text-neutral-400 flex items-center gap-1.5">
                  <Lock className="w-3 h-3 text-neutral-400" />
                  ARCHIVE EXT-03
                </span>
                <span className="text-[9px] font-sans uppercase tracking-[0.2em] px-2 py-0.5 bg-neutral-800 text-neutral-300">
                  FALL MATURATION
                </span>
              </div>

              <h3 className="font-serif text-2xl text-white font-normal tracking-tight mb-2">
                AMBRE IMPÉRIAL
              </h3>
              <p className="font-sans text-xs text-neutral-400 leading-relaxed mb-6">
                A sumptuous meditation on golden benzoin resin, smoked labdanum, and velvety Madagascar vanilla pod.
              </p>
            </div>

            <div className="pt-4 border-t border-neutral-800 flex items-center justify-between">
              <span className="text-[10px] font-sans uppercase tracking-[0.2em] text-neutral-500">
                Extrait • 50ml
              </span>
              <span className="text-[11px] font-sans text-neutral-300 uppercase tracking-wider">
                Private Preview Soon
              </span>
            </div>
          </div>

          {/* Vault Flacon 02 */}
          <div className="p-8 border border-neutral-800 bg-neutral-900/60 backdrop-blur-sm flex flex-col justify-between hover:border-neutral-600 transition-colors">
            <div>
              <div className="flex items-center justify-between mb-6">
                <span className="text-[9px] font-sans uppercase tracking-[0.24em] text-neutral-400 flex items-center gap-1.5">
                  <Lock className="w-3 h-3 text-neutral-400" />
                  ARCHIVE EXT-04
                </span>
                <span className="text-[9px] font-sans uppercase tracking-[0.2em] px-2 py-0.5 bg-neutral-800 text-neutral-300">
                  WINTER RELEASE
                </span>
              </div>

              <h3 className="font-serif text-2xl text-white font-normal tracking-tight mb-2">
                BOIS SACRÉ
              </h3>
              <p className="font-sans text-xs text-neutral-400 leading-relaxed mb-6">
                A sacred, austere composition of Japanese Hinoki wood, dry papyrus leaves, and white incense smoke.
              </p>
            </div>

            <div className="pt-4 border-t border-neutral-800 flex items-center justify-between">
              <span className="text-[10px] font-sans uppercase tracking-[0.2em] text-neutral-500">
                Extrait • 50ml
              </span>
              <span className="text-[11px] font-sans text-neutral-300 uppercase tracking-wider">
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
