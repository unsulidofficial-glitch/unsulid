import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import Container from '@/components/ui/Container';
import { Scale, CheckCircle2, AlertCircle, ArrowLeft } from 'lucide-react';

import { BRAND_NAME, SITE_URL } from '@/data/products';

export const metadata: Metadata = {
  title: 'Terms & Conditions',
  description:
    'UNSULID HIGH CLASS Terms & Conditions covering INR pricing, promotional coupons, COD handling fee, order acceptance, and brand intellectual property in India.',
  alternates: {
    canonical: `${SITE_URL}/terms`,
  },
  openGraph: {
    title: `Terms & Conditions | ${BRAND_NAME}`,
    description: 'Terms and conditions governing orders on unsulid.com in India.',
    url: `${SITE_URL}/terms`,
    siteName: BRAND_NAME,
    locale: 'en_IN',
    type: 'website',
  },
};

export default function TermsPage() {
  return (
    <div className="w-full bg-[#FAF8F3] text-[#0B0B0B] py-12 sm:py-16">
      <Container className="max-w-4xl">
        {/* Back Link */}
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs font-sans uppercase tracking-[0.2em] text-[#08090B] font-semibold hover:text-[#181A20] mb-8 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Return to Storefront</span>
        </Link>

        {/* Page Header */}
        <div className="border-b border-[#E5E2D9] pb-8 mb-10">
          <div className="flex items-center gap-2 text-[#08090B] text-xs font-sans uppercase tracking-[0.25em] font-semibold mb-3">
            <Scale className="w-4 h-4" />
            <span>Operating Agreement</span>
          </div>
          <h1 className="font-serif text-3xl sm:text-5xl font-normal text-[#0B0B0B] tracking-tight mb-4">
            Terms &amp; Conditions
          </h1>
          <p className="font-sans text-sm sm:text-base text-[#52545B] leading-relaxed max-w-2xl">
            Welcome to UNSULID®. By browsing our boutique storefront or purchasing our fragrances, you agree to these terms governed under the laws of Gujarat, India.
          </p>
        </div>

        {/* Terms Content */}
        <div className="space-y-10 font-sans text-sm text-[#0B0B0B]/85 leading-relaxed">
          <section className="bg-white/70 backdrop-blur-sm border border-[#E5E2D9] rounded-2xl p-6 sm:p-8 shadow-sm">
            <h2 className="font-serif text-xl sm:text-2xl text-[#08090B] font-normal mb-3 flex items-center gap-2.5">
              <CheckCircle2 className="w-5 h-5 text-[#08090B]" />
              1. Boutique Orders &amp; Contract Acceptance
            </h2>
            <p className="mb-3 text-[#52545B]">
              Receipt of an order confirmation number (e.g. <span className="font-mono text-[#08090B] font-semibold">UNS-2026-XXXX</span>) signifies acknowledgement of your order. UNSULID reserves the prerogative to accept or decline any order in circumstances including, but not limited to, inventory allocation, verification discrepancies, or unserviceable postal codes.
            </p>
            <p className="text-[#52545B]">
              Each bottle of <strong className="text-[#0B0B0B]">HIGH CLASS</strong> and <strong className="text-[#0B0B0B]">BLACK</strong> is batch-inspected prior to sealing. Orders are non-transferable once processed for Surat factory dispatch.
            </p>
          </section>

          <section className="bg-white/70 backdrop-blur-sm border border-[#E5E2D9] rounded-2xl p-6 sm:p-8 shadow-sm">
            <h2 className="font-serif text-xl sm:text-2xl text-[#08090B] font-normal mb-3 flex items-center gap-2.5">
              <CheckCircle2 className="w-5 h-5 text-[#08090B]" />
              2. Transparent Pricing &amp; Promotional Codes
            </h2>
            <p className="mb-3 text-[#52545B]">
              All fragrance prices are quoted in Indian Rupees (₹) and are inclusive of applicable Goods and Services Tax (GST). Promotional coupons (such as <span className="font-mono text-[#08090B]">WELCOME10</span>) must be applied at checkout prior to final settlement.
            </p>
            <p className="text-[#52545B]">
              Cash on Delivery (COD) carries a nominal handling fee of ₹50 to cover secure courier currency handling. Orders eligible for complimentary shipping (subtotals of ₹999 or greater) will reflect free delivery automatically.
            </p>
          </section>

          <section className="bg-white/70 backdrop-blur-sm border border-[#E5E2D9] rounded-2xl p-6 sm:p-8 shadow-sm">
            <h2 className="font-serif text-xl sm:text-2xl text-[#08090B] font-normal mb-3 flex items-center gap-2.5">
              <AlertCircle className="w-5 h-5 text-[#08090B]" />
              3. Intellectual Property Rights
            </h2>
            <p className="text-[#52545B]">
              The trademarks <strong className="text-[#0B0B0B]">UNSULID®</strong>, <strong className="text-[#0B0B0B]">HIGH CLASS</strong>, <strong className="text-[#0B0B0B]">BLACK</strong>, our signature flacon designs, visual assets, olfactory formulations, and brand aesthetics are protected proprietary assets. Unauthorized reproduction, commercial distribution, or imitation is strictly prohibited.
            </p>
          </section>
        </div>
      </Container>
    </div>
  );
}

