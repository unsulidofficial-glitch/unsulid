import React from 'react';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import Container from '@/components/ui/Container';
import JsonLd from '@/components/seo/JsonLd';
import { BRAND_NAME, PRIVATE_VAULT_UPCOMING, SITE_URL } from '@/data/products';
import { ArrowRight } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Fragrance Collections — Men, Women & Unisex Eau de Parfum',
  description:
    'Explore UNSULID HIGH CLASS fragrance collections in India: Men’s, Women’s, Unisex & The Inaugural Duet Eau de Parfum editions, plus Private Vault previews.',
  alternates: {
    canonical: `${SITE_URL}/collections`,
  },
  openGraph: {
    title: `Fragrance Collections | ${BRAND_NAME}`,
    description:
      'Shop Men’s, Women’s, Unisex, and New Eau de Parfum collections from UNSULID HIGH CLASS in India.',
    url: `${SITE_URL}/collections`,
    siteName: BRAND_NAME,
    locale: 'en_IN',
    type: 'website',
  },
};

const collections = [
  {
    slug: 'mens',
    title: "Men's Collection",
    subtitle: 'Daytime & Evening Eau de Parfum',
    description:
      'Structured everyday poise in HIGH CLASS (₹1,499) paired with bold nocturnal depth in BLACK (₹1,699) for office, travel, and evening occasions.',
    image: '/images/products/black-quiet-luxury.jpg',
    featuredPerfumes: ['HIGH CLASS (50 ml EDP)', 'BLACK (50 ml EDP)'],
    tag: 'Active Collection',
  },
  {
    slug: 'womens',
    title: "Women's Collection",
    subtitle: 'Modern Elegance • Day & Evening',
    description:
      'Clean everyday confidence and evening sophistication crafted for modern Indian schedules — available individually or together in The Inaugural Duet.',
    image: '/images/products/high-class-quiet-luxury.jpg',
    featuredPerfumes: ['HIGH CLASS (50 ml EDP)', 'BLACK (50 ml EDP)'],
    tag: 'Active Collection',
  },
  {
    slug: 'unisex',
    title: 'Unisex Collection',
    subtitle: 'Versatile Day-to-Night Wardrobe',
    description:
      'Gender-inclusive 50 ml Eau de Parfum expressions built around occasion rather than labels — transition seamlessly from morning meetings to late nights.',
    image: '/images/banners/hero-quiet-luxury.jpg',
    featuredPerfumes: ['HIGH CLASS', 'BLACK', 'The Inaugural Duet (₹2,599)'],
    tag: 'Signature Choice',
  },
  {
    slug: 'new',
    title: 'New Arrivals & The Private Vault',
    subtitle: 'Inaugural EDP Launch & Forthcoming Releases',
    description:
      'Shop our active launch editions HIGH CLASS and BLACK, or preview upcoming unpublished concepts from The Private Vault.',
    image: '/images/products/inaugural-duet.jpg',
    featuredPerfumes: ['HIGH CLASS (₹1,499)', 'BLACK (₹1,699)', 'Duet (₹2,599)'],
    tag: 'Inaugural Release',
  },
];

export default function CollectionsPage() {
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        name: 'UNSULID HIGH CLASS Fragrance Collections',
        url: `${SITE_URL}/collections`,
        description:
          'Curated Eau de Parfum collections from UNSULID HIGH CLASS in India.',
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
          { '@type': 'ListItem', position: 2, name: 'Collections', item: `${SITE_URL}/collections` },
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
            <span className="w-2 h-2 rounded-full bg-[#08090B]" />
            <span>Curated Fragrance Collections</span>
          </div>
          <h1 className="font-serif text-3xl sm:text-5xl font-semibold text-[#08090B] tracking-tight mb-4">
            The Fragrance Collections
            <span className="inline-block w-2.5 h-2.5 rounded-full bg-[#08090B] ml-1.5" />
          </h1>
          <p className="font-sans text-sm sm:text-base text-[#52545B] leading-relaxed">
            Explore UNSULID HIGH CLASS Eau de Parfum editions curated by occasion and wardrobe style across India.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-10 mb-14">
          {collections.map((col) => (
            <Link
              key={col.slug}
              href={`/collections/${col.slug}`}
              className="group relative bg-white rounded-3xl overflow-hidden border border-[#08090B]/12 shadow-sm hover:shadow-xl hover:border-[#08090B] transition-all duration-300 flex flex-col justify-between"
            >
              <div className="relative h-64 sm:h-72 w-full bg-[#08090B] overflow-hidden">
                <Image
                  src={col.image}
                  alt={`UNSULID ${col.title} Eau de Parfum`}
                  fill
                  sizes="(max-width: 768px) 100vw, 50vw"
                  className="object-cover object-center transition-transform duration-700 group-hover:scale-105 opacity-90"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />
                <span className="absolute top-4 left-4 text-[10px] font-mono uppercase tracking-wider px-3 py-1 rounded-full bg-[#FAF8F3] text-[#08090B] font-semibold">
                  {col.tag}
                </span>
                <div className="absolute bottom-5 left-6 right-6 text-white">
                  <span className="text-[11px] font-mono uppercase tracking-[0.2em] text-white/75 block mb-1">
                    {col.subtitle}
                  </span>
                  <h2 className="font-serif text-2xl sm:text-3xl font-normal tracking-tight">
                    {col.title}
                  </h2>
                </div>
              </div>

              <div className="p-6 sm:p-8 flex flex-col justify-between flex-1">
                <p className="font-sans text-xs sm:text-sm text-[#52545B] leading-relaxed mb-6">
                  {col.description}
                </p>

                <div className="border-t border-[#E5E2D9] pt-4 flex items-center justify-between gap-3">
                  <div className="flex flex-wrap gap-1.5">
                    {col.featuredPerfumes.map((p) => (
                      <span
                        key={p}
                        className="text-[10px] font-sans px-2.5 py-0.5 rounded-full bg-[#FAF8F3] border border-[#E5E2D9] text-[#08090B]"
                      >
                        {p}
                      </span>
                    ))}
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-sans font-semibold text-[#08090B] shrink-0">
                    <span>Explore</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>

        <div className="rounded-3xl bg-[#08090B] text-white p-8 sm:p-10 text-center">
          <span className="text-[10px] font-mono uppercase tracking-[0.26em] text-white/75 block mb-2">
            UPCOMING • UNPUBLISHED
          </span>
          <h2 className="font-serif text-2xl sm:text-3xl mb-2">
            {PRIVATE_VAULT_UPCOMING.collectionName}
          </h2>
          <p className="text-xs sm:text-sm text-white/75 max-w-xl mx-auto mb-4">
            Future releases ({PRIVATE_VAULT_UPCOMING.editions.join(', ')}) are planned under The Private Vault and remain unpublished until official release.
          </p>
          <Link
            href="/#newsletter"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#FAF8F3] text-[#08090B] font-mono text-xs uppercase tracking-[0.16em] font-bold hover:bg-white transition-colors"
          >
            <span>Join Private Circle Updates</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </Container>
    </div>
  );
}
