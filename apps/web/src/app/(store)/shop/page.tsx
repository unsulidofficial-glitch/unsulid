import React from 'react';
import type { Metadata } from 'next';
import ShopClient from './ShopClient';
import JsonLd from '@/components/seo/JsonLd';
import { BRAND_NAME, SITE_URL } from '@/data/products';
import { fetchLiveMilestone, getLiveCatalog } from '@/lib/catalog';

export const revalidate = 60;

export const metadata: Metadata = {
  title: '360° Flagship Boutique & Shop | UNSULID®',
  description:
    'Step inside the interactive UNSULID 360° Flagship Boutique to explore HIGH CLASS 50 ml Eau de Parfum and order direct across India.',
  alternates: {
    canonical: `${SITE_URL}/shop`,
  },
  openGraph: {
    title: `360° Flagship Boutique | ${BRAND_NAME}`,
    description:
      'Enter our 360° luxury perfume boutique and discover UNSULID HIGH CLASS (50 ml Eau de Parfum).',
    url: `${SITE_URL}/shop`,
    siteName: BRAND_NAME,
    locale: 'en_IN',
    type: 'website',
  },
};

export default async function ShopPage() {
  const [catalog, milestone] = await Promise.all([getLiveCatalog(), fetchLiveMilestone()]);
  const flagship = catalog.highClass;

  const shopSchema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        name: 'UNSULID 360° Flagship Store & HIGH CLASS Eau de Parfum',
        url: `${SITE_URL}/shop`,
        description: 'Interactive 360-degree UNSULID flagship store presenting HIGH CLASS 50 ml EDP.',
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
          { '@type': 'ListItem', position: 2, name: 'Shop', item: `${SITE_URL}/shop` },
        ],
      },
      {
        '@type': 'Product',
        name: `UNSULID ${flagship.name} 50 ml Eau de Parfum`,
        url: `${SITE_URL}/product/${flagship.slug}`,
        image: `${SITE_URL}${flagship.gallery[0]?.src || '/images/products/high-class-quiet-luxury.jpg'}`,
        offers: {
          '@type': 'Offer',
          url: `${SITE_URL}/product/${flagship.slug}`,
          priceCurrency: 'INR',
          price: String(flagship.price),
          availability: flagship.isAvailable
            ? 'https://schema.org/InStock'
            : 'https://schema.org/OutOfStock',
        },
      },
    ],
  };

  return (
    <>
      <JsonLd data={shopSchema} />
      <ShopClient product={flagship} milestone={milestone} />
    </>
  );
}
