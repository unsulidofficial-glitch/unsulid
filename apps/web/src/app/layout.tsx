import type { Metadata, Viewport } from 'next';
import { Cormorant_Garamond, Manrope } from 'next/font/google';
import { AuthProvider } from '@/context/AuthContext';
import { CartProvider } from '@/context/CartContext';
import CartToast from '@/components/cart/CartToast';
import CartDrawer from '@/components/cart/CartDrawer';
import GoogleAuthModal from '@/components/auth/GoogleAuthModal';
import SideBackHomeNav from '@/components/layout/SideBackHomeNav';
import VisitorTracker from '@/components/analytics/VisitorTracker';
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
    default: 'UNSULID® | Haute Parfumerie & Fine Fragrances',
    template: '%s | UNSULID®',
  },
  description:
    'UNSULID® is an independent fragrance maison crafting pure, architectural extraits with 30% oil concentration. Discover HIGH CLASS and BLACK.',
  keywords: [
    'UNSULID',
    'Haute Parfumerie',
    'Luxury Perfumes',
    'HIGH CLASS Fragrance',
    'BLACK Extrait de Parfum',
    'Fine Fragrance Maison',
  ],
  authors: [{ name: 'UNSULID' }],
  metadataBase: new URL('https://unsulid.com'),
  openGraph: {
    title: 'UNSULID® | Haute Parfumerie & Fine Fragrances',
    description:
      'Architectural olfactory extraits crafted with 30% pure perfume concentration. Discover HIGH CLASS and BLACK.',
    url: 'https://unsulid.com',
    siteName: 'UNSULID',
    locale: 'en_IN',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'UNSULID® | Fine Fragrances',
    description:
      'Architectural olfactory extraits crafted with 30% pure perfume concentration. Discover HIGH CLASS and BLACK.',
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
    <html lang="en" className={`${cormorant.variable} ${manrope.variable}`}>
      <body className="font-sans bg-[#FBFBFA] text-[#0A0A0A] antialiased selection:bg-[#0A0A0A] selection:text-[#FFFFFF]">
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
