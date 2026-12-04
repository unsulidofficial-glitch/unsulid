import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import Container from '@/components/ui/Container';
import JsonLd from '@/components/seo/JsonLd';
import { BRAND_NAME, SITE_URL } from '@/data/products';
import { Sparkles, Shield, Heart, Award, ArrowRight } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Our Story & Direct-to-Consumer Philosophy',
  description:
    'Learn about UNSULID HIGH CLASS: an Indian direct-to-consumer Eau de Parfum brand offering 50 ml HIGH CLASS (₹1,499), BLACK (₹1,699), and The Inaugural Duet (₹2,599).',
  alternates: {
    canonical: `${SITE_URL}/about`,
  },
  openGraph: {
    title: `Our Story | ${BRAND_NAME}`,
    description:
      'Accessible modern luxury Eau de Parfum crafted for India by UNSULID HIGH CLASS.',
    url: `${SITE_URL}/about`,
    siteName: BRAND_NAME,
    locale: 'en_IN',
    type: 'website',
  },
};

export default function AboutPage() {
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'AboutPage',
        name: `About ${BRAND_NAME}`,
        url: `${SITE_URL}/about`,
        mainEntity: {
          '@type': 'Organization',
          name: BRAND_NAME,
          url: SITE_URL,
          email: 'concierge@unsulid.com',
          address: {
            '@type': 'PostalAddress',
            addressLocality: 'Surat',
            addressRegion: 'Gujarat',
            addressCountry: 'IN',
          },
        },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
          { '@type': 'ListItem', position: 2, name: 'About', item: `${SITE_URL}/about` },
        ],
      },
    ],
  };

  return (
    <div className="w-full bg-[#FAF8F3] text-[#0B0B0B] py-12 sm:py-16">
      <JsonLd data={schema} />
      <Container>
        <div className="max-w-3xl mx-auto text-center mb-16">
          <div className="inline-flex items-center gap-2 text-xs font-sans uppercase tracking-[0.25em] text-[#08090B] font-semibold mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            <span>THE {BRAND_NAME} PHILOSOPHY</span>
          </div>
          <h1 className="font-serif text-3xl sm:text-5xl lg:text-6xl font-normal text-[#0B0B0B] tracking-tight mb-6">
            More Than a Fragrance.{' '}
            <span className="text-[#08090B] italic block sm:inline">An Identity.</span>
          </h1>
          <p className="font-sans text-sm sm:text-base text-[#52545B] leading-relaxed">
            Founded in India with a clear premise: fine Eau de Parfum presentation and balanced everyday-to-evening versatility should not require inflated luxury department store markups.
          </p>
        </div>

        <div className="relative rounded-3xl overflow-hidden bg-[#08090B] text-white p-8 sm:p-14 mb-16 shadow-xl">
          <div className="relative z-10 max-w-2xl">
            <span className="text-xs uppercase tracking-[0.25em] text-[#CDF22B] font-mono font-semibold block mb-2">
              Surat Fragrance &amp; Logistics Hub
            </span>
            <h2 className="font-serif text-2xl sm:text-4xl font-normal mb-4">
              Two Focused Eau de Parfum Expressions
            </h2>
            <p className="font-sans text-xs sm:text-sm text-white/85 leading-relaxed mb-6">
              From our Surat, Gujarat dispatch hub, <strong className="text-white">UNSULID HIGH CLASS</strong> delivers two purposeful 50 ml Eau de Parfum editions across India: <strong className="text-white">HIGH CLASS</strong> for refined daytime wear (₹1,499) and <strong className="text-white">BLACK</strong> for bold evening occasions (₹1,699), or paired together in <strong className="text-white">The Inaugural Duet</strong> (₹2,599).
            </p>
            <div className="grid grid-cols-3 gap-4 max-w-md text-xs font-sans text-[#FAF8F3]">
              <div className="bg-white/10 rounded-2xl p-3.5">
                <strong className="font-serif text-xl sm:text-2xl text-[#CDF22B] block">EDP</strong>
                <span>50 ml Format</span>
              </div>
              <div className="bg-white/10 rounded-2xl p-3.5">
                <strong className="font-serif text-xl sm:text-2xl text-[#CDF22B] block">₹1,499+</strong>
                <span>Direct Pricing</span>
              </div>
              <div className="bg-white/10 rounded-2xl p-3.5">
                <strong className="font-serif text-xl sm:text-2xl text-[#CDF22B] block">Pan-India</strong>
                <span>Surat Dispatch</span>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
          <div className="bg-white rounded-3xl p-8 border border-[#E5E2D9] shadow-sm">
            <div className="w-10 h-10 rounded-2xl bg-[#FAF8F3] text-[#08090B] flex items-center justify-center mb-5">
              <Shield className="w-5 h-5" />
            </div>
            <h3 className="font-serif text-xl text-[#0B0B0B] font-medium mb-2">
              Transparent Formulation Focus
            </h3>
            <p className="font-sans text-xs sm:text-sm text-[#52545B] leading-relaxed">
              We publish only verified product specifications—clear 50 ml Eau de Parfum concentration, transparent INR pricing, and straightforward shipping and return policies.
            </p>
          </div>

          <div className="bg-white rounded-3xl p-8 border border-[#E5E2D9] shadow-sm">
            <div className="w-10 h-10 rounded-2xl bg-[#FAF8F3] text-[#08090B] flex items-center justify-center mb-5">
              <Award className="w-5 h-5" />
            </div>
            <h3 className="font-serif text-xl text-[#0B0B0B] font-medium mb-2">
              Day &amp; Night Versatility
            </h3>
            <p className="font-sans text-xs sm:text-sm text-[#52545B] leading-relaxed">
              HIGH CLASS is tailored for daytime routines, college, and offices, while BLACK is styled for evening dinners, celebrations, and nightlife.
            </p>
          </div>

          <div className="bg-white rounded-3xl p-8 border border-[#E5E2D9] shadow-sm">
            <div className="w-10 h-10 rounded-2xl bg-[#FAF8F3] text-[#08090B] flex items-center justify-center mb-5">
              <Heart className="w-5 h-5" />
            </div>
            <h3 className="font-serif text-xl text-[#0B0B0B] font-medium mb-2">
              Direct-to-Consumer Value
            </h3>
            <p className="font-sans text-xs sm:text-sm text-[#52545B] leading-relaxed">
              By shipping direct from our Surat hub with free express courier over ₹999, you get architectural luxury presentation at fair Indian prices.
            </p>
          </div>
        </div>

        <div className="text-center bg-white rounded-3xl p-10 border border-[#E5E2D9] max-w-2xl mx-auto">
          <h2 className="font-serif text-2xl sm:text-3xl text-[#0B0B0B] font-normal mb-3">
            Explore The Inaugural Duet
          </h2>
          <p className="font-sans text-xs sm:text-sm text-[#52545B] leading-relaxed mb-6">
            Discover HIGH CLASS (₹1,499) for daytime poise and BLACK (₹1,699) for evening presence, or pair both 50 ml bottles for ₹2,599.
          </p>
          <div className="flex items-center justify-center gap-4 flex-wrap">
            <Link
              href="/product/the-inaugural-duet"
              className="px-7 py-3 rounded-full bg-[#08090B] text-[#FAF8F3] text-xs font-sans font-semibold hover:bg-[#181A20] transition-colors shadow-sm inline-flex items-center gap-2"
            >
              <span>Shop The Duet (₹2,599)</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/journal"
              className="px-7 py-3 rounded-full bg-transparent border border-[#0B0B0B] text-[#0B0B0B] text-xs font-sans font-semibold hover:bg-[#0B0B0B] hover:text-white transition-colors"
            >
              Read EDP Guides
            </Link>
          </div>
        </div>
      </Container>
    </div>
  );
}
