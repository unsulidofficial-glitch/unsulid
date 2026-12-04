import React from 'react';
import type { Metadata } from 'next';
import ShopClient from './ShopClient';
import JsonLd from '@/components/seo/JsonLd';
import { BRAND_NAME, SITE_URL } from '@/data/products';
import { getLiveCatalog } from '@/lib/catalog';

export const revalidate = 60;

export const metadata: Metadata = {
  title: 'Shop Luxury Eau de Parfum India (HIGH CLASS, BLACK & The Duet)',
  description:
    'Browse UNSULID HIGH CLASS (50 ml EDP, ₹1,499), BLACK (50 ml EDP, ₹1,699), and The Inaugural Duet (2 bottles, ₹2,599) with Pan-India express delivery.',
  alternates: {
    canonical: `${SITE_URL}/shop`,
  },
  openGraph: {
    title: `Shop Luxury Eau de Parfum | ${BRAND_NAME}`,
    description:
      'Explore active UNSULID 50 ml Eau de Parfum editions: HIGH CLASS (₹1,499), BLACK (₹1,699), and The Inaugural Duet (₹2,599).',
    url: `${SITE_URL}/shop`,
    siteName: BRAND_NAME,
    locale: 'en_IN',
    type: 'website',
  },
};

export default async function ShopPage() {
  const catalog = await getLiveCatalog();

  const shopSchema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        name: 'Shop UNSULID HIGH CLASS Eau de Parfum Fragrances',
        url: `${SITE_URL}/shop`,
        description:
          'Active UNSULID Eau de Parfum collection in India: HIGH CLASS, BLACK, and The Inaugural Duet.',
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
          { '@type': 'ListItem', position: 2, name: 'Shop', item: `${SITE_URL}/shop` },
        ],
      },
      {
        '@type': 'ItemList',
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
            offers: {
              '@type': 'Offer',
              url: `${SITE_URL}/product/${product.slug}`,
              priceCurrency: 'INR',
              price: String(product.price),
              availability: product.isAvailable
                ? 'https://schema.org/InStock'
                : 'https://schema.org/OutOfStock',
            },
          },
        })),
      },
    ],
  };

  return (
    <>
      <JsonLd data={shopSchema} />
      <ShopClient products={catalog.allActive} />
    </>
  );
}
