import React from 'react';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import Container from '@/components/ui/Container';
import { cn } from '@/lib/utils';

export interface FooterProps {
  className?: string;
}

export const Footer: React.FC<FooterProps> = ({ className }) => {
  return (
    <footer
      role="contentinfo"
      className={cn('w-full bg-[#08090B] text-[#FAF8F3] border-t border-white/10 pt-16 pb-20 md:pb-16', className)}
    >
      <Container>
        {/* Main Footer Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 lg:gap-8 pb-12 border-b border-neutral-800">
          {/* Brand Column (Spans 2 columns on lg) */}
          <div className="lg:col-span-2 flex flex-col pr-0 lg:pr-10">
            <Link href="/" className="inline-block select-none mb-4">
              <span className="font-serif text-3xl tracking-[0.24em] font-normal text-white block">
                UNSULID
              </span>
              <span className="text-[8px] uppercase tracking-[0.38em] text-neutral-400 font-sans font-medium block mt-0.5">
                HAUTE PARFUMERIE
              </span>
            </Link>

            <p className="font-sans text-xs text-neutral-400 leading-relaxed max-w-sm">
              UNSULID HIGH CLASS is an Indian direct-to-consumer fragrance house dedicated to modern Eau de Parfum expressions crafted for everyday and evening wear.
            </p>

            <div className="mt-6 flex items-center gap-2 text-[10px] font-mono uppercase tracking-[0.2em] text-neutral-300">
              <span className="w-2 h-2 rounded-full bg-white/75" />
              <span>Eau de Parfum (EDP) • 50 ml Bottles</span>
            </div>
          </div>

          {/* Creations Column */}
          <div className="flex flex-col">
            <h2 className="font-serif text-sm text-white tracking-[0.18em] mb-4 uppercase font-normal">
              Creations
            </h2>
            <ul className="flex flex-col gap-2.5 text-xs font-sans text-neutral-400">
              <li>
                <Link href="/shop" className="hover:text-white transition-colors">
                  All Fragrances
                </Link>
              </li>
              <li>
                <Link
                  href="/product/high-class"
                  className="hover:text-white transition-colors flex items-center justify-between group"
                >
                  <span>HIGH CLASS (₹1,499)</span>
                  <ArrowUpRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                </Link>
              </li>
              <li>
                <Link
                  href="/product/black"
                  className="hover:text-white transition-colors flex items-center justify-between group"
                >
                  <span>BLACK (₹1,699)</span>
                  <ArrowUpRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                </Link>
              </li>
              <li>
                <Link href="/product/the-inaugural-duet" className="hover:text-white transition-colors">
                  The Inaugural Duet (₹2,599)
                </Link>
              </li>
            </ul>
          </div>

          {/* Collections Column */}
          <div className="flex flex-col">
            <h2 className="font-serif text-sm text-white tracking-[0.18em] mb-4 uppercase font-normal">
              Collections &amp; Guides
            </h2>
            <ul className="flex flex-col gap-2.5 text-xs font-sans text-neutral-400">
              <li>
                <Link href="/collections" className="hover:text-white transition-colors">
                  All Collections
                </Link>
              </li>
              <li>
                <Link href="/collections/mens" className="hover:text-white transition-colors">
                  Men&apos;s Perfumes
                </Link>
              </li>
              <li>
                <Link href="/collections/womens" className="hover:text-white transition-colors">
                  Women&apos;s Perfumes
                </Link>
              </li>
              <li>
                <Link href="/collections/unisex" className="hover:text-white transition-colors">
                  Unisex Perfumes
                </Link>
              </li>
              <li>
                <Link href="/journal" className="hover:text-white transition-colors">
                  Fragrance Journal (EDP Guides)
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-white transition-colors">
                  About UNSULID
                </Link>
              </li>
            </ul>
          </div>

          {/* Concierge Care */}
          <div className="flex flex-col">
            <h2 className="font-serif text-sm text-white tracking-[0.18em] mb-4 uppercase font-normal">
              Client Concierge
            </h2>
            <ul className="flex flex-col gap-2.5 text-xs font-sans text-neutral-400 mb-6">
              <li>
                <Link href="/track-order" className="hover:text-white transition-colors">
                  Track Delivery
                </Link>
              </li>
              <li>
                <Link href="/account" className="hover:text-white transition-colors">
                  Client Profile
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-white transition-colors">
                  Bespoke Inquiries
                </Link>
              </li>
              <li className="text-neutral-500 text-[11px] mt-1">
                concierge@unsulid.com
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Legal & Copyright Bar */}
        <div className="pt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-[10px] text-neutral-500 font-sans tracking-wide">
          <div>
            <span>© {new Date().getFullYear()} UNSULID® HAUTE PARFUMERIE. ALL RIGHTS RESERVED.</span>
          </div>

          {/* Legal Policies */}
          <div className="flex flex-wrap items-center justify-center gap-5 sm:gap-6">
            <Link href="/privacy" className="hover:text-neutral-300 transition-colors">
              Privacy
            </Link>
            <Link href="/terms" className="hover:text-neutral-300 transition-colors">
              Terms of Service
            </Link>
            <Link href="/refund" className="hover:text-neutral-300 transition-colors">
              Returns &amp; Exchanges
            </Link>
            <Link href="/shipping" className="hover:text-neutral-300 transition-colors">
              Complimentary Shipping
            </Link>
          </div>
        </div>
      </Container>
    </footer>
  );
};

export default Footer;
