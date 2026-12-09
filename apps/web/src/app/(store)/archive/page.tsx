import React from 'react';
import type { Metadata } from 'next';
import ArchiveClient from './ArchiveClient';
import FashionMilestoneSection from '@/components/home/FashionMilestoneSection';
import { getLiveCatalog, fetchLiveMilestone } from '@/lib/catalog';
import { SITE_URL } from '@/data/products';

export const revalidate = 60;

export const metadata: Metadata = {
  title: 'The Private Circle | UNSULID®',
  description:
    'Inside The Private Circle by UNSULID: Signature foundations, 6 two-month Seasonal chapters, Occasional Editions, Limited Editions, and the 4,000-bottle milestone to Fashion.',
  alternates: {
    canonical: `${SITE_URL}/archive`,
  },
};

export default async function ArchivePage() {
  const [catalog, milestone] = await Promise.all([getLiveCatalog(), fetchLiveMilestone()]);

  return (
    <>
      <ArchiveClient coreProduct={catalog.highClass} />
      <FashionMilestoneSection initialMilestone={milestone} compact />
    </>
  );
}
