import React from 'react';
import type { Metadata } from 'next';
import CollectionDetailClient, { CollectionMeta } from './CollectionDetailClient';
import JsonLd from '@/components/seo/JsonLd';
import { BRAND_NAME, SITE_URL } from '@/data/products';
import { getLiveCatalog } from '@/lib/catalog';

export const revalidate = 60;

const collectionDatabase: Record<string, CollectionMeta> = {
  mens: {
    slug: 'mens',
    title: "Men's Eau de Parfum Collection",
    tagline: 'Daytime Poise • Evening Confidence',
    description:
      'Explore men’s Eau de Parfum selections from UNSULID HIGH CLASS: HIGH CLASS (50 ml, ₹1,499) for office and daily wear, and BLACK (50 ml, ₹1,699) for evenings.',
    bannerImage: '/images/products/black-quiet-luxury.jpg',
  },
  womens: {
    slug: 'womens',
    title: "Women's Eau de Parfum Collection",
    tagline: 'Refined Presence • Day to Night',
    description:
      'Discover balanced 50 ml Eau de Parfum editions suited to daily schedules and evening celebrations across India, available individually or in The Inaugural Duet.',
    bannerImage: '/images/products/high-class-quiet-luxury.jpg',
  },
  unisex: {
    slug: 'unisex',
    title: 'Unisex Eau de Parfum Collection',
    tagline: 'Occasion-Led • Gender-Inclusive',
    description:
      'UNSULID fragrances are built around daytime composure (HIGH CLASS) and evening presence (BLACK)—pair both 50 ml bottles together for ₹2,599.',
    bannerImage: '/images/banners/hero-quiet-luxury.jpg',
  },
  new: {
    slug: 'new',
    title: 'Inaugural Launch Series & Private Vault',
    tagline: 'Active EDP Releases • Forthcoming Previews',
    description:
      'Shop active 50 ml Eau de Parfum editions HIGH CLASS (₹1,499), BLACK (₹1,699), and The Inaugural Duet (₹2,599), plus unpublished Private Vault previews.',
    bannerImage: '/images/products/inaugural-duet.jpg',
  },
};

export function generateStaticParams() {
  return Object.keys(collectionDatabase).map((slug) => ({ slug }));
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const slug = (params.slug || 'new').toLowerCase();
  const collection = collectionDatabase[slug] || {
    slug,
    title: 'Eau de Parfum Collection',
    tagline: BRAND_NAME,
    description: 'Explore active UNSULID HIGH CLASS Eau de Parfum editions in India.',
    bannerImage: '/images/banners/hero-quiet-luxury.jpg',
  };

  const url = `${SITE_URL}/collections/${slug}`;
  return {
    title: `${collection.title} | Shop India`,
    description: collection.description,
    alternates: { canonical: url },
    openGraph: {
      title: `${collection.title} | ${BRAND_NAME}`,
      description: collection.description,
      url,
      siteName: BRAND_NAME,
      locale: 'en_IN',
      images: [{ url: `${SITE_URL}${collection.bannerImage}` }],
      type: 'website',
    },
  };
}

export default async function CollectionDetailPage({ params }: { params: { slug: string } }) {
  const slug = (params.slug || 'new').toLowerCase();
  const collection = collectionDatabase[slug] || {
    slug,
    title: 'Eau de Parfum Collection',
    tagline: 'HIGH CLASS & BLACK',
    description:
      'Explore active UNSULID HIGH CLASS Eau de Parfum bottles crafted for daytime and evening wear across India.',
    bannerImage: '/images/banners/hero-quiet-luxury.jpg',
  };

  const catalog = await getLiveCatalog();
  const url = `${SITE_URL}/collections/${slug}`;

  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        name: collection.title,
        description: collection.description,
        url,
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
          { '@type': 'ListItem', position: 2, name: 'Collections', item: `${SITE_URL}/collections` },
          { '@type': 'ListItem', position: 3, name: collection.title, item: url },
        ],
      },
    ],
  };

  return (
    <>
      <JsonLd data={schema} />
      <CollectionDetailClient collection={collection} products={catalog.allActive} />
    </>
  );
}
