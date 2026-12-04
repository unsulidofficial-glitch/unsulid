import React from 'react';
import type { Metadata } from 'next';
import HeroSection from '@/components/home/HeroSection';
import ValueProposition from '@/components/home/ValueProposition';
import CollectionsSection from '@/components/home/CollectionsSection';
import BestsellersSection from '@/components/home/BestsellersSection';
import OlfactoryArchitectureSection from '@/components/home/OlfactoryArchitectureSection';
import ShopByOccasion from '@/components/home/ShopByOccasion';
import BrandStorySection from '@/components/home/BrandStorySection';
import ComingSoonSection from '@/components/home/ComingSoonSection';
import NewsletterSection from '@/components/home/NewsletterSection';
import JsonLd from '@/components/seo/JsonLd';
import { BRAND_NAME, SITE_URL } from '@/data/products';
import { getLiveCatalog } from '@/lib/catalog';

export const revalidate = 60;

export const metadata: Metadata = {
  title: `${BRAND_NAME} | Luxury Eau de Parfum India (HIGH CLASS & BLACK)`,
  description:
    'Shop UNSULID HIGH CLASS (50 ml EDP, ₹1,499), BLACK (50 ml EDP, ₹1,699), and The Inaugural Duet (2 bottles, ₹2,599) with Pan-India express shipping.',
  alternates: {
    canonical: SITE_URL,
  },
  openGraph: {
    title: `${BRAND_NAME} | Luxury Eau de Parfum India`,
    description:
      'Discover UNSULID HIGH CLASS (₹1,499), BLACK (₹1,699), and The Inaugural Duet (₹2,599 for 2 bottles) — modern Eau de Parfum expressions shipped across India.',
    url: SITE_URL,
    siteName: BRAND_NAME,
    locale: 'en_IN',
    type: 'website',
    images: [
      {
        url: `${SITE_URL}/images/banners/hero-quiet-luxury.jpg`,
        width: 1200,
        height: 675,
        alt: 'UNSULID HIGH CLASS and BLACK 50ml Eau de Parfum collection',
      },
    ],
  },
};

export default async function HomePage() {
  const catalog = await getLiveCatalog();

  const graphSchema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': `${SITE_URL}/#organization`,
        name: BRAND_NAME,
        alternateName: ['UNSULID', 'UNSULID Fine Fragrances'],
        url: SITE_URL,
        logo: `${SITE_URL}/icon.png`,
        email: 'concierge@unsulid.com',
        areaServed: {
          '@type': 'Country',
          name: 'India',
        },
        address: {
          '@type': 'PostalAddress',
          addressLocality: 'Surat',
          addressRegion: 'Gujarat',
          addressCountry: 'IN',
        },
      },
      {
        '@type': 'WebSite',
        '@id': `${SITE_URL}/#website`,
        url: SITE_URL,
        name: BRAND_NAME,
        inLanguage: 'en-IN',
        publisher: {
          '@id': `${SITE_URL}/#organization`,
        },
        potentialAction: {
          '@type': 'SearchAction',
          target: {
            '@type': 'EntryPoint',
            urlTemplate: `${SITE_URL}/shop?search={search_term_string}`,
          },
          'query-input': 'required name=search_term_string',
        },
      },
      {
        '@type': 'ItemList',
        '@id': `${SITE_URL}/#active-catalog`,
        name: 'UNSULID HIGH CLASS Active Eau de Parfum Collection',
        numberOfItems: catalog.allActive.length,
        itemListElement: catalog.allActive.map((product, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          item: {
            '@type': 'Product',
            name:
              product.slug === 'the-inaugural-duet'
                ? 'UNSULID The Inaugural Duet (2 × 50 ml Eau de Parfum)'
                : `UNSULID ${product.name} 50 ml Eau de Parfum`,
            url: `${SITE_URL}/product/${product.slug}`,
            image: `${SITE_URL}${product.gallery[0]?.src || '/images/banners/hero-quiet-luxury.jpg'}`,
            description: product.description,
            brand: {
              '@type': 'Brand',
              name: BRAND_NAME,
            },
            offers: {
              '@type': 'Offer',
              url: `${SITE_URL}/product/${product.slug}`,
              priceCurrency: 'INR',
              price: String(product.price),
              availability: product.isAvailable
                ? 'https://schema.org/InStock'
                : 'https://schema.org/OutOfStock',
              itemCondition: 'https://schema.org/NewCondition',
            },
          },
        })),
      },
    ],
  };

  return (
    <>
      <JsonLd data={graphSchema} />
      <HeroSection />
      <BestsellersSection />
      <OlfactoryArchitectureSection />
      <ShopByOccasion />
      <ValueProposition />
      <CollectionsSection />
      <BrandStorySection />
      <ComingSoonSection />
      <NewsletterSection />
    </>
  );
}
