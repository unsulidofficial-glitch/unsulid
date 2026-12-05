import React from 'react';
import AnnouncementBar from '@/components/layout/AnnouncementBar';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import BottomNav from '@/components/layout/BottomNav';
import StoreMotionEngine from '@/components/motion/StoreMotionEngine';

export default function StoreLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative min-h-screen flex flex-col bg-[#FAF8F3] text-[#08090B] selection:bg-[#08090B] selection:text-[#FAF8F3] w-full max-w-full overflow-x-hidden font-sans">
      <StoreMotionEngine />
      <AnnouncementBar />
      <Header />
      <main id="main-content" className="flex-1 flex flex-col w-full max-w-full min-w-0 overflow-x-hidden">
        {children}
      </main>
      <Footer />
      <BottomNav />
    </div>
  );
}

