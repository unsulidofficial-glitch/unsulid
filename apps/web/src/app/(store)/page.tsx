import React from 'react';
import type { Metadata } from 'next';
import AnnouncementBar from '@/components/layout/AnnouncementBar';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import BottomNav from '@/components/layout/BottomNav';
import HeroSection from '@/components/home/HeroSection';
import ValueProposition from '@/components/home/ValueProposition';
import CollectionsSection from '@/components/home/CollectionsSection';
import BestsellersSection from '@/components/home/BestsellersSection';
import OlfactoryArchitectureSection from '@/components/home/OlfactoryArchitectureSection';
import ShopByOccasion from '@/components/home/ShopByOccasion';
import BrandStorySection from '@/components/home/BrandStorySection';
import ComingSoonSection from '@/components/home/ComingSoonSection';
import NewsletterSection from '@/components/home/NewsletterSection';

export const metadata: Metadata = {
  title: 'UNSULID® | Haute Parfumerie & Extrait de Parfum',
  description:
    'Experience the quiet luxury of UNSULID®. Architectural, long-wearing perfume extraits crafted with 30% fine fragrance oil.',
};

export default function HomePage() {
  return (
    <div className="relative min-h-screen flex flex-col bg-[#FBFBFA] text-[#0A0A0A] selection:bg-[#0A0A0A] selection:text-[#FFFFFF] w-full max-w-full overflow-x-hidden font-sans">
      {/* SECTION 1: TOP ANNOUNCEMENT BAR */}
      <AnnouncementBar message="COMPLIMENTARY NATIONWIDE EXPRESS COURIER • THE INAUGURAL FLACONS: HIGH CLASS & BLACK • 30% EXTRAIT" />

      {/* SECTION 2: MINIMALIST QUIET LUXURY HEADER */}
      <Header />

      {/* MAIN VIEWPORT FLOW */}
      <main id="main-content" className="flex-1 flex flex-col w-full max-w-full min-w-0 overflow-x-hidden">
        {/* 1. FULL-WIDTH CINEMATIC TOP HERO BANNER */}
        <HeroSection />

        {/* 2. THE SIGNATURE FLACONS (HIGH CLASS & BLACK SHOWCASE) */}
        <BestsellersSection />

        {/* 3. INTERACTIVE OLFACTORY PYRAMID & PERFORMANCE */}
        <OlfactoryArchitectureSection />

        {/* 4. THE CHRONO-OLFACTORY DUET (DAYLIGHT VS NOCTURNAL RITUAL) */}
        <ShopByOccasion />

        {/* 4. ATELIER CRAFTSMANSHIP (THE THREE PILLARS OF HAUTE PARFUMERIE) */}
        <ValueProposition />

        {/* 5. CURATED OLFACTORY FAMILIES (WOODS, FLORALS, AMBERS, EXTRAITS) */}
        <CollectionsSection />

        {/* 6. MAISON STORY & ATELIER MANIFESTO */}
        <BrandStorySection />

        {/* 7. THE PRIVATE VAULT (ARCHIVAL RELEASES) */}
        <ComingSoonSection />

        {/* 8. CLIENT PRIVILEGE REGISTRY (NEWSLETTER) */}
        <NewsletterSection />
      </main>

      {/* SECTION 11: LUXURY FOOTER */}
      <Footer />

      {/* MOBILE BOTTOM NAVIGATION DOCK */}
      <BottomNav />
    </div>
  );
}
