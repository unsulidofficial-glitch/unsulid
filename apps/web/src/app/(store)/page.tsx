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
import HomeFAQSection, { homeFaqs } from '@/components/home/HomeFAQSection';
import NewsletterSection from '@/components/home/NewsletterSection';
import JsonLd from '@/components/seo/JsonLd';
import { BRAND_NAME, SITE_URL } from '@/data/products';
import { getLiveCatalog } from '@/lib/catalog';

export const revalidate = 60;

export const metadata: Metadata = {
  title: {
    absolute: 'UNSULID® Official Website | Luxury Perfumes & Extrait de Parfum India',
  },
  description:
    "Discover UNSULID – India's luxury fragrance house. Explore premium Extrait de Parfum fragrances crafted for timeless elegance. Experience the art of luxury.",
  alternates: {
    canonical: SITE_URL,
  },
  openGraph: {
    title: 'UNSULID® Official Website | Luxury Perfumes & Extrait de Parfum India',
    description:
      "Discover UNSULID – India's luxury fragrance house. Explore HIGH CLASS (₹1,499), BLACK (₹1,699), and The Inaugural Duet (₹2,599 for 2 bottles).",
    url: SITE_URL,
    siteName: 'UNSULID',
    locale: 'en_IN',
    type: 'website',
    images: [
      {
        url: `${SITE_URL}/images/banners/hero-quiet-luxury.jpg`,
        width: 1200,
        height: 675,
        alt: 'UNSULID Luxury Perfumes — HIGH CLASS and BLACK 50ml bottles',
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
        name: 'UNSULID',
        legalName: 'UNSULID',
        alternateName: [
          'UNSULID HIGH CLASS',
          'UNSULID Perfumes',
          'UNSULID Luxury Fragrances',
          'UNSULID Fine Fragrances',
        ],
        description:
          'UNSULID is an Indian luxury perfume brand offering direct-to-consumer Eau de Parfum creations including HIGH CLASS and BLACK.',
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
        alternateName: ['UNSULID Perfumes', 'UNSULID Luxury Fragrances', 'UNSULID HIGH CLASS'],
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
      {
        '@type': 'FAQPage',
        '@id': `${SITE_URL}/#faq`,
        mainEntity: homeFaqs.map((faq) => ({
          '@type': 'Question',
          name: faq.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: faq.answer,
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
      <HomeFAQSection />
      <NewsletterSection />
    </>
  );
}
