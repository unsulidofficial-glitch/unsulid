import React from 'react';
import type { Metadata } from 'next';
import HeroSection from '@/components/home/HeroSection';
import HighClassShowcaseSection from '@/components/home/HighClassShowcaseSection';
import BrandStorySection from '@/components/home/BrandStorySection';
import FashionMilestoneSection from '@/components/home/FashionMilestoneSection';
import NewsletterSection from '@/components/home/NewsletterSection';
import JsonLd from '@/components/seo/JsonLd';
import { BRAND_NAME, SITE_URL } from '@/data/products';
import { getLiveCatalog, fetchLiveMilestone } from '@/lib/catalog';

export const revalidate = 60;

export const metadata: Metadata = {
  title: {
    absolute: 'UNSULID® Official Website | HIGH CLASS Eau de Parfum India',
  },
  description:
    'Discover UNSULID HIGH CLASS — a focused 50 ml Eau de Parfum crafted for everyday refinement in India, shipped direct from our Surat atelier.',
  alternates: {
    canonical: SITE_URL,
  },
  openGraph: {
    title: 'UNSULID® Official Website | HIGH CLASS Eau de Parfum India',
    description:
      'Explore UNSULID HIGH CLASS (50 ml Eau de Parfum) — minimalist direct-to-consumer perfumery shipped across India.',
    url: SITE_URL,
    siteName: 'UNSULID',
    locale: 'en_IN',
    type: 'website',
    images: [
      {
        url: `${SITE_URL}/images/products/high-class-quiet-luxury.jpg`,
        width: 1200,
        height: 675,
        alt: 'UNSULID HIGH CLASS 50ml Eau de Parfum',
      },
    ],
  },
};

export default async function HomePage() {
  const [catalog, milestone] = await Promise.all([getLiveCatalog(), fetchLiveMilestone()]);
  const flagship = catalog.highClass;

  const graphSchema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': `${SITE_URL}/#organization`,
        name: 'UNSULID',
        legalName: 'UNSULID',
        alternateName: ['UNSULID HIGH CLASS', 'UNSULID Perfumes', 'UNSULID Fine Fragrances'],
        description:
          'UNSULID is an Indian direct-to-consumer fragrance house presenting HIGH CLASS Eau de Parfum.',
        url: `${SITE_URL}/`,
        logo: {
          '@type': 'ImageObject',
          url: `${SITE_URL}/icon.png`,
          width: 192,
          height: 192,
        },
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
        url: `${SITE_URL}/`,
        name: 'UNSULID',
        alternateName: ['UNSULID Perfumes', 'UNSULID HIGH CLASS'],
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
        '@type': 'Product',
        '@id': `${SITE_URL}/#flagship-product`,
        name: `UNSULID ${flagship.name} 50 ml Eau de Parfum`,
        url: `${SITE_URL}/product/${flagship.slug}`,
        image: `${SITE_URL}${flagship.gallery[0]?.src || '/images/products/high-class-quiet-luxury.jpg'}`,
        description: flagship.description,
        brand: {
          '@type': 'Brand',
          name: BRAND_NAME,
        },
        offers: {
          '@type': 'Offer',
          url: `${SITE_URL}/product/${flagship.slug}`,
          priceCurrency: 'INR',
          price: String(flagship.price),
          availability: flagship.isAvailable
            ? 'https://schema.org/InStock'
            : 'https://schema.org/OutOfStock',
          itemCondition: 'https://schema.org/NewCondition',
        },
      },
    ],
  };

  return (
    <>
      <JsonLd data={graphSchema} />
      <HeroSection product={flagship} />
      <HighClassShowcaseSection product={flagship} />
      <BrandStorySection pricePlaceholder={flagship.pricePlaceholder} />
      <FashionMilestoneSection initialMilestone={milestone} compact />
      <NewsletterSection />
    </>
  );
}
