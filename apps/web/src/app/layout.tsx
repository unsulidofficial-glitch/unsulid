import type { Metadata, Viewport } from 'next';
import { Cormorant_Garamond, Manrope } from 'next/font/google';
import { AuthProvider } from '@/context/AuthContext';
import { CartProvider } from '@/context/CartContext';
import CartToast from '@/components/cart/CartToast';
import CartDrawer from '@/components/cart/CartDrawer';
import GoogleAuthModal from '@/components/auth/GoogleAuthModal';
import SideBackHomeNav from '@/components/layout/SideBackHomeNav';
import VisitorTracker from '@/components/analytics/VisitorTracker';
import { SITE_URL, BRAND_NAME } from '@/data/products';
import './globals.css';

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  variable: '--font-cormorant',
  weight: ['400', '500', '600', '700'],
  display: 'swap',
});

const manrope = Manrope({
  subsets: ['latin'],
  variable: '--font-manrope',
  weight: ['400', '500', '600', '700'],
  display: 'swap',
});

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  themeColor: '#0A0A0A',
};

export const metadata: Metadata = {
  title: {
    default: 'UNSULID® Official Website | Luxury Perfumes & Extrait de Parfum India',
    template: '%s | UNSULID',
  },
  description:
    "Discover UNSULID – India's luxury fragrance house. Explore premium Extrait de Parfum fragrances crafted for timeless elegance. Experience the art of luxury.",
  keywords: [
    'UNSULID',
    'UNSULID Perfumes',
    'UNSULID Luxury Fragrance',
    'UNSULID HIGH CLASS',
    'UNSULID Official',
    'UNSULID India',
    'UNSULID Extrait de Parfum',
    'UNSULID Eau de Parfum',
    'Luxury perfume India',
  ],
  authors: [{ name: 'UNSULID' }],
  metadataBase: new URL(SITE_URL),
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
        url: '/images/banners/hero-quiet-luxury.jpg',
        width: 1200,
        height: 675,
        alt: 'UNSULID Luxury Perfumes — HIGH CLASS and BLACK 50ml bottles',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'UNSULID® Official Website | Luxury Perfumes India',
    description:
      "Discover UNSULID – India's luxury fragrance house. Shop HIGH CLASS (₹1,499), BLACK (₹1,699), and The Inaugural Duet (₹2,599).",
    images: ['/images/banners/hero-quiet-luxury.jpg'],
  },
  icons: {
    icon: [
      { url: '/icon.png', type: 'image/png', sizes: '192x192' },
      { url: '/favicon.ico', sizes: 'any' },
    ],
    apple: '/apple-icon.png',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en-IN" className={`${cormorant.variable} ${manrope.variable}`}>
      <body className="font-sans bg-[#FAF8F3] text-[#08090B] antialiased selection:bg-[#08090B] selection:text-[#FAF8F3]">
        <AuthProvider>
          <CartProvider>
            <VisitorTracker />
            <SideBackHomeNav />
            {children}
            <CartDrawer />
            <CartToast />
            <GoogleAuthModal />
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
