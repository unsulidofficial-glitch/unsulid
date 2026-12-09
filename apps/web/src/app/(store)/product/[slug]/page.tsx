import React from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import Container from '@/components/ui/Container';
import NewsletterSection from '@/components/home/NewsletterSection';
import ProductGallery from '@/components/products/ProductGallery';
import ProductPurchasePanel from '@/components/products/ProductPurchasePanel';
import StickyMobileAddToCart from '@/components/products/StickyMobileAddToCart';
import ProductStorySection from '@/components/products/ProductStorySection';
import ProductPresentationSection from '@/components/products/ProductPresentationSection';
import ProductPoliciesSection from '@/components/products/ProductPoliciesSection';
import ProductFAQSection from '@/components/products/ProductFAQSection';
import RelatedFragranceSection from '@/components/products/RelatedFragranceSection';
import JsonLd from '@/components/seo/JsonLd';
import { BRAND_NAME, SITE_URL } from '@/data/products';
import { getAllProductSlugs, getLiveProductBySlug } from '@/lib/catalog';
import { ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';

export const revalidate = 60;

interface ProductPageProps {
  params: {
    slug: string;
  };
}

export function generateStaticParams() {
  return getAllProductSlugs().map((slug) => ({
    slug,
  }));
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const product = await getLiveProductBySlug(params.slug);

  if (!product) {
    return {
      title: 'Product Not Found',
      robots: { index: false, follow: false },
    };
  }

  const title =
    product.slug === 'the-inaugural-duet'
      ? `The Inaugural Duet (2 × 50ml EDP Set — ₹${product.price.toLocaleString('en-IN')})`
      : `${product.name} Eau de Parfum 50ml (₹${product.price.toLocaleString('en-IN')})`;
  const description = `${product.description} ${product.brandPositioning}`;
  const url = `${SITE_URL}/product/${product.slug}`;
  const ogImage = product.gallery[0]?.src || '/images/banners/hero-quiet-luxury.jpg';

  return {
    title,
    description,
    alternates: {
      canonical: url,
    },
    openGraph: {
      title: `${title} | ${BRAND_NAME}`,
      description,
      url,
      siteName: BRAND_NAME,
      locale: 'en_IN',
      images: [
        {
          url: `${SITE_URL}${ogImage}`,
          width: 1000,
          height: 1250,
          alt: `${product.name} ${product.concentration}`,
        },
      ],
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: `${title} | ${BRAND_NAME}`,
      description,
      images: [`${SITE_URL}${ogImage}`],
    },
  };
}

export default async function ProductDetailPage({ params }: ProductPageProps) {
  const product = await getLiveProductBySlug(params.slug);

  if (!product) {
    notFound();
  }

  const isDark = product.palette.themeMode === 'dark';
  const productUrl = `${SITE_URL}/product/${product.slug}`;
  const sku =
    product.slug === 'the-inaugural-duet'
      ? 'UNS-DUET-2X50ML'
      : `UNS-${product.slug.toUpperCase()}-50ML`;

  const schemaGraph = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Product',
        '@id': `${productUrl}#product`,
        name:
          product.slug === 'the-inaugural-duet'
            ? 'UNSULID The Inaugural Duet (2 × 50 ml Eau de Parfum Set)'
            : `UNSULID ${product.name} 50 ml Eau de Parfum`,
        sku,
        url: productUrl,
        image: product.gallery.map((g) => `${SITE_URL}${g.src}`),
        description: `${product.description} ${product.brandPositioning}`,
        brand: {
          '@type': 'Brand',
          name: BRAND_NAME,
        },
        category: product.category,
        additionalProperty: product.specsTable.map((row) => ({
          '@type': 'PropertyValue',
          name: row.label,
          value: row.value,
        })),
        offers: {
          '@type': 'Offer',
          url: productUrl,
          priceCurrency: 'INR',
          price: String(product.price),
          availability: product.isAvailable
            ? 'https://schema.org/InStock'
            : 'https://schema.org/OutOfStock',
          itemCondition: 'https://schema.org/NewCondition',
          seller: {
            '@type': 'Organization',
            name: BRAND_NAME,
            url: SITE_URL,
          },
          shippingDetails: {
            '@type': 'OfferShippingDetails',
            shippingDestination: {
              '@type': 'DefinedRegion',
              addressCountry: 'IN',
            },
            shippingRate: {
              '@type': 'MonetaryAmount',
              value: product.price >= 999 ? '0' : '99',
              currency: 'INR',
            },
          },
          hasMerchantReturnPolicy: {
            '@type': 'MerchantReturnPolicy',
            applicableCountry: 'IN',
            returnPolicyCategory: 'https://schema.org/MerchantReturnFiniteReturnWindow',
            merchantReturnDays: 7,
            returnMethod: 'https://schema.org/ReturnByMail',
          },
        },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'Home',
            item: SITE_URL,
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: 'Shop Fragrances',
            item: `${SITE_URL}/shop`,
          },
          {
            '@type': 'ListItem',
            position: 3,
            name: product.name,
            item: productUrl,
          },
        ],
      },
      {
        '@type': 'FAQPage',
        mainEntity: product.faqs.map((faq) => ({
          '@type': 'Question',
          name: faq.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: faq.answer,
          },
        })),
      },
    ],
  };

  return (
    <div
      className={cn(
        'w-full',
        isDark ? 'bg-[#0C0C0C] text-white' : 'bg-[#FAF8F3] text-[#08090B]'
      )}
    >
      <JsonLd data={schemaGraph} />

      {/* Breadcrumb Navigation Bar */}
      <div
        className={cn(
          'w-full border-b py-3 text-xs font-sans',
          isDark
            ? 'bg-[#121212] border-neutral-800 text-neutral-400'
            : 'bg-[#FAF8F3] border-[#08090B]/10 text-[#08090B]/60'
        )}
      >
        <Container>
          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 overflow-x-auto whitespace-nowrap">
            <Link href="/" className={cn('transition-colors', isDark ? 'hover:text-white' : 'hover:text-[#08090B]')}>
              Home
            </Link>
            <ChevronRight className="w-3.5 h-3.5 opacity-60 shrink-0" />
            <Link href="/shop" className={cn('transition-colors', isDark ? 'hover:text-white' : 'hover:text-[#08090B]')}>
              Shop Fragrances
            </Link>
            <ChevronRight className="w-3.5 h-3.5 opacity-60 shrink-0" />
            <span className={cn('font-semibold', isDark ? 'text-white' : 'text-[#08090B]')}>
              {product.name}
            </span>
          </nav>
        </Container>
      </div>

      {/* PRIMARY PRODUCT SHOWCASE */}
      <section aria-label="Product Showcase" className="w-full py-8 sm:py-14">
        <Container>
          <div data-reveal="" className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-start max-w-7xl mx-auto">
            <div className="lg:col-span-6 lg:sticky lg:top-28">
              <ProductGallery images={product.gallery} productName={product.name} />
            </div>

            <div className="lg:col-span-6">
              <ProductPurchasePanel product={product} />
            </div>
          </div>
        </Container>
      </section>

      {/* VERIFIED SPECIFICATIONS TABLE (SEO + AI ANSWER ENGINES) */}
      <section
        aria-label={`${product.name} Product Specifications`}
        className={cn(
          'w-full py-12 sm:py-16 border-t',
          isDark ? 'bg-[#101010] border-neutral-800 text-white' : 'bg-white border-neutral-200 text-neutral-950'
        )}
      >
        <Container size="narrow" className="py-0">
          <div data-reveal="" className="mb-6 text-center">
            <span className="text-[10px] font-mono uppercase tracking-[0.26em] text-neutral-400 block mb-2">
              VERIFIED PRODUCT FACTS
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl font-normal">
              {product.name} Specifications
            </h2>
          </div>
          <div
            className={cn(
              'overflow-hidden rounded-2xl border',
              isDark ? 'border-neutral-800 bg-[#0A0A0A]' : 'border-neutral-200 bg-[#FAF8F3]'
            )}
          >
            <dl className={cn('divide-y', isDark ? 'divide-neutral-800' : 'divide-neutral-200')}>
              {product.specsTable.map((row) => (
                <div
                  key={row.label}
                  className="grid grid-cols-1 sm:grid-cols-3 gap-1 sm:gap-4 px-5 py-3.5 text-xs font-sans"
                >
                  <dt className={cn('font-semibold uppercase tracking-wider text-[10px]', isDark ? 'text-neutral-400' : 'text-neutral-500')}>
                    {row.label}
                  </dt>
                  <dd className={cn('sm:col-span-2', isDark ? 'text-neutral-200' : 'text-neutral-900')}>
                    {row.label.startsWith('Price') ? `${product.pricePlaceholder} (Inclusive of taxes)` : row.value}
                  </dd>
                </div>
              ))}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-1 sm:gap-4 px-5 py-3.5 text-xs font-sans">
                <dt className={cn('font-semibold uppercase tracking-wider text-[10px]', isDark ? 'text-neutral-400' : 'text-neutral-500')}>
                  Availability
                </dt>
                <dd className={cn('sm:col-span-2 font-medium', isDark ? 'text-neutral-200' : 'text-neutral-900')}>
                  {product.isAvailable ? 'In Stock (Ships across India)' : 'Currently Out of Stock'}
                </dd>
              </div>
            </dl>
          </div>
        </Container>
      </section>

      <ProductStorySection product={product} />
      <ProductPresentationSection product={product} />
      <ProductPoliciesSection themeMode={product.palette.themeMode} />
      <ProductFAQSection
        faqs={product.faqs}
        productName={product.name}
        themeMode={product.palette.themeMode}
      />
      {product.slug !== 'high-class' && <RelatedFragranceSection currentProduct={product} />}
      <NewsletterSection />
      <StickyMobileAddToCart product={product} />
    </div>
  );
}
