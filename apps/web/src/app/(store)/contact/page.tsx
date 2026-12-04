import React from 'react';
import type { Metadata } from 'next';
import ContactClient from './ContactClient';
import JsonLd from '@/components/seo/JsonLd';
import { BRAND_NAME, SITE_URL } from '@/data/products';

export const metadata: Metadata = {
  title: 'Contact Concierge & Support (India)',
  description:
    'Contact UNSULID HIGH CLASS customer concierge at concierge@unsulid.com for Eau de Parfum selection help, gifting, or order tracking in India.',
  alternates: {
    canonical: `${SITE_URL}/contact`,
  },
  openGraph: {
    title: `Contact Concierge | ${BRAND_NAME}`,
    description: 'Get support with UNSULID Eau de Parfum orders, gifting, or fragrance advice in India.',
    url: `${SITE_URL}/contact`,
    siteName: BRAND_NAME,
    locale: 'en_IN',
    type: 'website',
  },
};

export default function ContactPage() {
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'ContactPage',
        name: `Contact ${BRAND_NAME}`,
        url: `${SITE_URL}/contact`,
        mainEntity: {
          '@type': 'Organization',
          name: BRAND_NAME,
          email: 'concierge@unsulid.com',
          url: SITE_URL,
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
          { '@type': 'ListItem', position: 2, name: 'Contact', item: `${SITE_URL}/contact` },
        ],
      },
    ],
  };

  return (
    <>
      <JsonLd data={schema} />
      <ContactClient />
    </>
  );
}
