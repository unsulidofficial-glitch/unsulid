import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import Container from '@/components/ui/Container';
import JsonLd from '@/components/seo/JsonLd';
import { journalArticles } from '@/data/journal';
import { BRAND_NAME, SITE_URL } from '@/data/products';
import { ArrowRight, BookOpen } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Fragrance Journal — Eau de Parfum Guides, Care & Gifting (India)',
  description:
    'Read UNSULID HIGH CLASS editorial guides on Eau de Parfum selection in India, comparing HIGH CLASS vs BLACK, proper application & storage, and luxury gifting.',
  alternates: {
    canonical: `${SITE_URL}/journal`,
  },
  openGraph: {
    title: `Fragrance Journal | ${BRAND_NAME}`,
    description:
      'Educational fragrance guides on Eau de Parfum selection, care in Indian weather, and gifting.',
    url: `${SITE_URL}/journal`,
    siteName: BRAND_NAME,
    locale: 'en_IN',
    type: 'website',
  },
};

export default function JournalPage() {
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Blog',
        name: `${BRAND_NAME} Fragrance Journal`,
        url: `${SITE_URL}/journal`,
        description:
          'Editorial guides on Eau de Parfum, selecting daytime vs evening fragrances, perfume care in India, and gifting.',
        publisher: {
          '@type': 'Organization',
          name: BRAND_NAME,
          url: SITE_URL,
        },
        blogPost: journalArticles.map((article) => ({
          '@type': 'BlogPosting',
          headline: article.title,
          url: `${SITE_URL}/journal/${article.slug}`,
          datePublished: article.publishedAt,
          dateModified: article.updatedAt,
          description: article.description,
        })),
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
          { '@type': 'ListItem', position: 2, name: 'Journal', item: `${SITE_URL}/journal` },
        ],
      },
    ],
  };

  return (
    <div className="w-full bg-[#FAF8F3] text-[#08090B] py-12 sm:py-16">
      <JsonLd data={schema} />
      <Container>
        <div className="text-center max-w-2xl mx-auto mb-12 sm:mb-16">
          <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-[0.25em] text-[#08090B]/70 font-semibold mb-3">
            <BookOpen className="w-3.5 h-3.5" />
            <span>UNSULID HIGH CLASS • JOURNAL</span>
          </div>
          <h1 className="font-serif text-3xl sm:text-5xl font-semibold text-[#08090B] tracking-tight mb-4">
            Eau de Parfum Guides &amp; Journal
          </h1>
          <p className="font-sans text-sm sm:text-base text-[#52545B] leading-relaxed">
            Clear, practical guidance on Eau de Parfum selection, daytime vs evening fragrances, bottle care in warm Indian climates, and fragrance gifting.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-6xl mx-auto">
          {journalArticles.map((article) => (
            <Link
              key={article.slug}
              href={`/journal/${article.slug}`}
              className="group bg-white rounded-3xl overflow-hidden border border-[#08090B]/12 hover:border-[#08090B] transition-all duration-300 shadow-xs hover:shadow-xl flex flex-col justify-between"
            >
              <div>
                <div className="relative h-56 w-full bg-[#08090B] overflow-hidden">
                  <Image
                    src={article.heroImage}
                    alt={article.heroAlt}
                    fill
                    sizes="(max-width: 768px) 100vw, 50vw"
                    className="object-cover object-center transition-transform duration-700 group-hover:scale-105 opacity-90"
                  />
                  <span className="absolute top-4 left-4 text-[10px] font-mono uppercase tracking-wider px-3 py-1 rounded-full bg-[#FAF8F3] text-[#08090B] font-semibold">
                    {article.category}
                  </span>
                </div>

                <div className="p-6 sm:p-8">
                  <span className="text-[11px] font-mono text-[#52545B] block mb-2">
                    {article.readTime} • Updated {article.updatedAt}
                  </span>
                  <h2 className="font-serif text-2xl text-[#08090B] font-medium mb-3 group-hover:underline">
                    {article.title}
                  </h2>
                  <p className="font-sans text-xs sm:text-sm text-[#52545B] leading-relaxed">
                    {article.description}
                  </p>
                </div>
              </div>

              <div className="px-6 sm:px-8 pb-6 pt-3 border-t border-[#E5E2D9] flex items-center justify-between text-xs font-sans font-semibold text-[#08090B]">
                <span>Read Guide</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>
          ))}
        </div>
      </Container>
    </div>
  );
}

