import React from 'react';
import AnnouncementBar from '@/components/layout/AnnouncementBar';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import BottomNav from '@/components/layout/BottomNav';
import StoreMotionEngine from '@/components/motion/StoreMotionEngine';
import { StoreEntranceProvider } from '@/context/StoreEntranceContext';

export default function StoreLayout({ children }: { children: React.ReactNode }) {
  return (
    <StoreEntranceProvider>
      <div className="relative min-h-screen flex flex-col bg-[#FAF8F3] text-[#08090B] selection:bg-[#08090B] selection:text-[#FAF8F3] w-full max-w-full overflow-x-clip font-sans">
        <StoreMotionEngine />
        <AnnouncementBar />
        <Header />
        <main id="main-content" className="flex-1 flex flex-col w-full max-w-full min-w-0 overflow-x-clip">
          {children}
        </main>
        <Footer />
        <BottomNav />
      </div>
    </StoreEntranceProvider>
  );
}

