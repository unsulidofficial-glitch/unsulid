'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Sparkles } from 'lucide-react';
import Container from '@/components/ui/Container';
import TiltCard from '@/components/motion/TiltCard';
import { cn } from '@/lib/utils';
import type { MilestoneData } from '@/lib/catalog';

export interface FashionMilestoneSectionProps {
  initialMilestone?: MilestoneData;
  compact?: boolean;
  className?: string;
}

const FALLBACK_MILESTONE: MilestoneData = {
  soldBottles: 0,
  targetBottles: 4000,
  percent: 0,
  remainingBottles: 4000,
  unlocked: false,
};

export const FashionMilestoneSection: React.FC<FashionMilestoneSectionProps> = ({
  initialMilestone = FALLBACK_MILESTONE,
  compact = false,
  className,
}) => {
  const [milestone, setMilestone] = useState<MilestoneData>(initialMilestone);

  useEffect(() => {
    let active = true;
    const apiBase = (process.env.NEXT_PUBLIC_API_URL || '').replace(/\/$/, '');
    const endpoint = apiBase ? `${apiBase}/api/products/milestone` : '/api/products/milestone';

    fetch(endpoint)
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        if (active && json?.success && json.milestone) {
          setMilestone(json.milestone);
        }
      })
      .catch(() => {
        // Keep SSR initialMilestone cleanly if offline
      });

    return () => {
      active = false;
    };
  }, []);

  const progressWidth = Math.max(milestone.soldBottles > 0 ? 1.5 : 0, Math.min(100, milestone.percent));

  return (
    <section
      aria-label="Road to 4,000 Bottles Lifestyle Milestone"
      className={cn(
        'w-full bg-[#FAF8F3] text-[#08090B] border-b border-[#08090B]/10',
        compact ? 'py-12 sm:py-16' : 'py-16 sm:py-22',
        className
      )}
    >
      <Container>
        <TiltCard
          data-reveal=""
          maxTilt={2.5}
          className="bg-white rounded-3xl border border-[#08090B]/12 p-7 sm:p-10 lg:p-12 shadow-[0_12px_40px_rgba(8,9,11,0.05)]"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* Left Copy */}
            <div className="lg:col-span-6">
              <div className="inline-flex items-center gap-2 text-[10px] font-mono uppercase tracking-[0.26em] text-[#08090B]/60 font-semibold mb-3">
                <span className="w-2 h-2 rounded-full bg-[#08090B] animate-unsulid-dot" />
                <span>THE ROAD TO LIFESTYLE &amp; FASHION</span>
              </div>

              <h2 className="font-serif text-3xl sm:text-4xl text-[#08090B] font-semibold tracking-tight leading-[1.12] mb-3">
                4,000 Bottles to Fashion Entry
                <span className="inline-block w-2.5 h-2.5 rounded-full bg-[#08090B] ml-1.5" />
              </h2>

              <p className="font-sans text-xs sm:text-sm text-[#08090B]/70 leading-relaxed mb-5 max-w-xl">
                Every bottle crafted and delivered moves UNSULID toward its next chapter. Once{' '}
                <strong className="text-[#08090B]">4,000 perfume bottles</strong> reach their owners, UNSULID expands from Fine Fragrance into strictly limited-piece <strong className="text-[#08090B]">Apparel &amp; Lifestyle Drops</strong>.
              </p>

              <Link
                href="/archive"
                className="luxury-sheen-btn inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.18em] font-semibold text-[#08090B] hover:underline underline-offset-4"
              >
                <span>Explore The Private Circle &amp; Cycles</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {/* Right Live Fill-Up Bar Module */}
            <div className="lg:col-span-6">
              <div className="rounded-2xl bg-[#FAF8F3] border border-[#08090B]/12 p-5 sm:p-6">
                <div className="flex items-baseline justify-between gap-4 mb-3">
                  <div>
                    <span className="text-[9.5px] font-mono uppercase tracking-[0.22em] text-[#08090B]/55 block mb-0.5">
                      LIVE HOUSE PROGRESS
                    </span>
                    <div className="flex items-baseline gap-2">
                      <span className="font-serif text-2xl sm:text-3xl font-bold text-[#08090B]">
                        {milestone.soldBottles.toLocaleString('en-IN')}
                      </span>
                      <span className="font-mono text-xs text-[#08090B]/55">
                        / {milestone.targetBottles.toLocaleString('en-IN')} BOTTLES
                      </span>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#08090B] text-[#FAF8F3] font-mono text-[10px] font-semibold tracking-wider uppercase">
                      <Sparkles className="w-3 h-3" />
                      {milestone.unlocked ? 'Fashion Unlocked' : `${milestone.percent}% Filled`}
                    </span>
                  </div>
                </div>

                {/* Progress Track */}
                <div
                  role="progressbar"
                  aria-valuenow={milestone.soldBottles}
                  aria-valuemin={0}
                  aria-valuemax={milestone.targetBottles}
                  aria-label="4,000 bottles milestone to Fashion entry"
                  className="relative w-full h-3.5 rounded-full bg-white border border-[#08090B]/15 overflow-hidden shadow-inner"
                >
                  <div
                    className="h-full rounded-full bg-[#08090B] transition-all duration-1000 ease-out"
                    style={{ width: `${progressWidth}%` }}
                  />
                </div>

                {/* Scale Ticks */}
                <div className="mt-2.5 flex items-center justify-between text-[9px] font-mono uppercase tracking-[0.16em] text-[#08090B]/50">
                  <span>0 Launch</span>
                  <span>1,000</span>
                  <span>2,000</span>
                  <span>3,000</span>
                  <span className="text-[#08090B] font-bold">4,000 • Fashion</span>
                </div>
              </div>
            </div>
          </div>
        </TiltCard>
      </Container>
    </section>
  );
};

export default FashionMilestoneSection;
