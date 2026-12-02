import React from 'react';
import Container from '@/components/ui/Container';
import { Truck, RotateCcw, Award, Headphones } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface ProductPoliciesSectionProps {
  className?: string;
  themeMode?: 'burgundy' | 'dark';
}

export const ProductPoliciesSection: React.FC<ProductPoliciesSectionProps> = ({
  className,
  themeMode = 'burgundy',
}) => {
  const isDark = themeMode === 'dark';

  const policies = [
    {
      icon: Truck,
      title: 'Pan-India Express Courier',
      subtitle: 'Complimentary on Launch Orders',
      desc: 'All consignments are packed in temperature-stabilized protective coffrets and dispatched via insured express couriers with live tracking.',
    },
    {
      icon: RotateCcw,
      title: 'Integrity Seal Policy',
      subtitle: 'Unopened Return Window',
      desc: 'Due to the intimate nature of fine fragrance, returns and exchanges are honored on unopened, factory-sealed coffrets within 7 days of delivery.',
    },
    {
      icon: Award,
      title: 'Direct Maison Crafting',
      subtitle: 'Zero Retail Markups',
      desc: 'We bypass retail intermediaries to invest directly in 30% perfume oil concentration, weighted crystalline glass, and long maceration.',
    },
    {
      icon: Headphones,
      title: 'Private Concierge',
      subtitle: 'Direct Advisory Desk',
      desc: 'Have questions regarding layering rituals, batch provenance, or bespoke gifting? Our fragrance advisory team is directly accessible.',
    },
  ];

  return (
    <section
      aria-label="Shipping, Returns and Brand Assurance"
      className={cn(
        'w-full py-14 sm:py-16 border-t',
        isDark
          ? 'bg-[#0C0C0C] text-white border-neutral-800'
          : 'bg-[#FFFFFF] text-neutral-950 border-neutral-200',
        className
      )}
    >
      <Container>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 max-w-6xl mx-auto">
          {policies.map((p, idx) => {
            const Icon = p.icon;
            return (
              <div key={idx} className="flex flex-col text-left">
                <div
                  className={cn(
                    'w-9 h-9 border flex items-center justify-center mb-4',
                    isDark
                      ? 'bg-neutral-900 border-neutral-800 text-neutral-300'
                      : 'bg-[#FBFBFA] border-neutral-200 text-neutral-900'
                  )}
                >
                  <Icon className="w-4 h-4 stroke-[1.5]" />
                </div>

                <h3 className={cn('font-serif text-lg font-normal mb-0.5', isDark ? 'text-white' : 'text-neutral-950')}>
                  {p.title}
                </h3>

                <span className="text-[9.5px] uppercase font-sans tracking-[0.2em] text-neutral-400 font-medium mb-2.5">
                  {p.subtitle}
                </span>

                <p className={cn('font-sans text-xs leading-relaxed', isDark ? 'text-neutral-400' : 'text-neutral-500')}>
                  {p.desc}
                </p>
              </div>
            );
          })}
        </div>
      </Container>
    </section>
  );
};

export default ProductPoliciesSection;
