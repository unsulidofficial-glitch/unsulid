'use client';

import React, { useState, useMemo, Suspense } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useSearchParams } from 'next/navigation';
import { Search, SlidersHorizontal, ArrowRight, Heart, ShoppingBag, Check, X, Lock } from 'lucide-react';
import Container from '@/components/ui/Container';
import { useCart } from '@/context/CartContext';
import { cn } from '@/lib/utils';

interface ProductItem {
  id: string;
  slug: string;
  code: string;
  name: string;
  subtitle: string;
  category: 'everyday' | 'evening' | 'unisex' | 'womens' | 'mens';
  concentration: string;
  price: number;
  originalPrice: number;
  badge?: string;
  image: string;
  notes: string;
  topNotes: string[];
  heartNotes: string[];
  baseNotes: string[];
  longevity: string;
  isUpcoming?: boolean;
  launchDate?: string;
}

const allCatalogProducts: ProductItem[] = [
  {
    id: 'high-class',
    slug: 'high-class',
    code: 'EXT-01',
    name: 'HIGH CLASS',
    subtitle: 'The Daylight Aura • Sophisticated Daily Wear',
    category: 'everyday',
    concentration: '30% Extrait de Parfum • 50ml',
    price: 1499,
    originalPrice: 1999,
    badge: 'Inaugural Release',
    image: '/images/products/high-class-quiet-luxury.jpg',
    notes: 'Italian Bergamot • Florentine Iris • Virginia Cedar • White Ambergris',
    topNotes: ['Italian Bergamot', 'French Lavender', 'Pink Pepper'],
    heartNotes: ['Florentine Iris', 'Green Cardamom', 'Clary Sage'],
    baseNotes: ['Virginia Cedarwood', 'White Ambergris', 'Cashmere Musk'],
    longevity: '12–14 Hours',
    isUpcoming: false,
  },
  {
    id: 'black',
    slug: 'black',
    code: 'EXT-02',
    name: 'BLACK',
    subtitle: 'The Nocturnal Seduction • Evening & Celebrations',
    category: 'evening',
    concentration: '30% Extrait de Parfum • 50ml',
    price: 1699,
    originalPrice: 2299,
    badge: 'Nocturnal Reserve',
    image: '/images/products/black-quiet-luxury.jpg',
    notes: 'Crushed Black Pepper • Smoked Vanilla • Rare Oud • Tuscan Leather',
    topNotes: ['Crushed Black Pepper', 'Smoked Bergamot', 'Spiced Nutmeg'],
    heartNotes: ['Omani Frankincense', 'Black Truffle', 'Smoked Vanilla'],
    baseNotes: ['Rare Agarwood (Oud)', 'Tuscan Leather', 'Dark Amber Resin'],
    longevity: '14–18 Hours',
    isUpcoming: false,
  },
  {
    id: 'royal-oud',
    slug: 'royal-oud',
    code: 'ARC-03',
    name: 'ROYAL OUD',
    subtitle: 'The Private Vault • Niche Agarwood Reserve',
    category: 'unisex',
    concentration: 'Extrait de Parfum • 50ml',
    price: 2499,
    originalPrice: 3299,
    badge: 'In Maturation',
    image: '/images/banners/hero-quiet-luxury.jpg',
    notes: 'Cambodian Oud • Damascus Rose • Birch Tar • Golden Amber',
    topNotes: ['Saffron', 'Smoked Birch', 'Cardamom'],
    heartNotes: ['Damascus Rose', 'Cambodian Oud', 'Coriander'],
    baseNotes: ['Amber Resin', 'Sandalwood', 'Civet Accord'],
    longevity: '18+ Hours',
    isUpcoming: true,
    launchDate: 'Winter 2026',
  },
  {
    id: 'velvet-rose',
    slug: 'velvet-rose',
    code: 'ARC-04',
    name: 'VELVET ROSE',
    subtitle: 'The Private Vault • Luminous Floral Amber',
    category: 'womens',
    concentration: 'Extrait de Parfum • 50ml',
    price: 2299,
    originalPrice: 2999,
    badge: 'In Maturation',
    image: '/images/banners/hero-quiet-luxury.jpg',
    notes: 'Turkish Rose • Red Currant • Ambergris • Bourbon Vanilla',
    topNotes: ['Red Currant', 'Mandarin Essence', 'Pink Freesia'],
    heartNotes: ['Turkish Rose Absolute', 'Magnolia', 'Peony'],
    baseNotes: ['Bourbon Vanilla', 'Ambergris', 'White Musk'],
    longevity: '12–14 Hours',
    isUpcoming: true,
    launchDate: 'Winter 2026',
  },
  {
    id: 'imperial-amber',
    slug: 'imperial-amber',
    code: 'ARC-05',
    name: 'IMPERIAL AMBER',
    subtitle: 'The Private Vault • Spicy Resinous Warmth',
    category: 'mens',
    concentration: 'Extrait de Parfum • 50ml',
    price: 2399,
    originalPrice: 3199,
    badge: 'In Maturation',
    image: '/images/products/inaugural-duet.jpg',
    notes: 'Spiced Nutmeg • Royal Amber • Cinnamon Bark • Tonka Bean',
    topNotes: ['Cinnamon Bark', 'Wild Cardamom', 'Sweet Orange'],
    heartNotes: ['Royal Amber', 'Roasted Coffee Bean', 'Orris Root'],
    baseNotes: ['Roasted Tonka Bean', 'Benzoin', 'Smoked Vetiver'],
    longevity: '16+ Hours',
    isUpcoming: true,
    launchDate: 'Winter 2026',
  },
];

const categoryTabs = [
  { id: 'all', label: 'All Archives' },
  { id: 'live', label: 'Inaugural Extraits (2)' },
  { id: 'everyday', label: 'Daylight (HIGH CLASS)' },
  { id: 'evening', label: 'Nocturnal (BLACK)' },
  { id: 'upcoming', label: 'The Private Vault' },
];

function ShopContent() {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get('search') || '';

  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [selectedTab, setSelectedTab] = useState<'all' | 'live' | 'everyday' | 'evening' | 'upcoming'>('all');
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc'>('featured');

  const { addToCart, toggleWishlist, isWishlisted } = useCart();
  const [addedSlug, setAddedSlug] = useState<string | null>(null);

  const filteredProducts = useMemo(() => {
    let list = [...allCatalogProducts];

    if (selectedTab === 'live') {
      list = list.filter((p) => !p.isUpcoming);
    } else if (selectedTab === 'upcoming') {
      list = list.filter((p) => p.isUpcoming);
    } else if (selectedTab === 'everyday') {
      list = list.filter((p) => p.category === 'everyday' || p.slug === 'high-class');
    } else if (selectedTab === 'evening') {
      list = list.filter((p) => p.category === 'evening' || p.slug === 'black');
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.subtitle.toLowerCase().includes(q) ||
          p.notes.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q)
      );
    }

    if (sortBy === 'price-asc') {
      list.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-desc') {
      list.sort((a, b) => b.price - a.price);
    }

    return list;
  }, [selectedTab, searchQuery, sortBy]);

  const liveProducts = filteredProducts.filter((p) => !p.isUpcoming);
  const upcomingProducts = filteredProducts.filter((p) => p.isUpcoming);

  const handleAddToCart = (product: ProductItem) => {
    addToCart({
      slug: product.slug,
      name: product.name,
      category: product.subtitle,
      image: product.image,
      size: '50ml',
      quantity: 1,
      pricePlaceholder: `₹${product.price.toLocaleString('en-IN')}`,
    });
    setAddedSlug(product.slug);
    setTimeout(() => setAddedSlug(null), 2000);
  };

  return (
    <div className="w-full bg-[#FAF8F3] text-[#08090B] py-12 sm:py-20">
      <Container>
        {/* Header Section */}
        <div className="text-center max-w-2xl mx-auto mb-12 sm:mb-14">
          <span className="inline-flex items-center gap-2 text-[10px] sm:text-[11px] uppercase tracking-[0.28em] text-[#08090B]/60 font-semibold mb-3 font-mono">
            <span className="w-2 h-2 rounded-full bg-[#CDF22B]" />
            <span>THE MAISON CATALOGUE</span>
          </span>
          <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-[#08090B] tracking-tight mb-4">
            Olfactory Creations
            <span className="inline-block w-2.5 h-2.5 rounded-full bg-[#CDF22B] ml-1.5" />
          </h1>
          <p className="font-sans text-xs sm:text-sm text-[#08090B]/65 leading-relaxed">
            Compounded in small batches at 30% Extrait concentration. Explore our inaugural flacons alongside forthcoming releases from The Private Vault.
          </p>
        </div>

        {/* Search & Filter Controls Bar */}
        <div className="bg-white p-4 sm:p-5 border border-neutral-200 mb-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="relative w-full md:w-96">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by flacon or note (e.g. Bergamot, Oud)..."
              className="w-full bg-[#FBFBFA] border border-neutral-200 py-2.5 pl-10 pr-10 text-xs sm:text-sm font-sans text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:border-neutral-950 focus:bg-white transition-all"
            />
            <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="p-1 text-neutral-400 hover:text-black absolute right-3 top-1/2 -translate-y-1/2"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-3 w-full md:w-auto justify-end">
            <SlidersHorizontal className="w-3.5 h-3.5 text-neutral-400" />
            <span className="text-[10px] font-sans uppercase tracking-[0.2em] text-neutral-400">Sort</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="bg-[#FBFBFA] border border-neutral-200 px-3.5 py-2 text-xs font-sans text-neutral-900 focus:outline-none focus:border-neutral-950"
            >
              <option value="featured">Curated Order</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-10 scrollbar-none">
          {categoryTabs.map((tab) => {
            const isActive = selectedTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSelectedTab(tab.id as any)}
                className={cn(
                  'px-5 py-2.5 text-[11px] font-sans uppercase tracking-[0.18em] font-medium whitespace-nowrap transition-all select-none border cursor-pointer',
                  isActive
                    ? 'bg-neutral-950 text-white border-neutral-950'
                    : 'bg-white border-neutral-200 text-neutral-600 hover:border-neutral-950 hover:text-black'
                )}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Search Results Summary */}
        {searchQuery.trim() && (
          <div className="flex items-center justify-between mb-8 pb-3 border-b border-neutral-200 text-xs font-sans text-neutral-500">
            <span>
              Showing {filteredProducts.length} result(s) for &ldquo;<strong className="text-neutral-900">{searchQuery}</strong>&rdquo;
            </span>
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="text-neutral-900 uppercase tracking-wider text-[11px] font-medium hover:underline"
            >
              Clear Filter
            </button>
          </div>
        )}

        {/* Empty State */}
        {filteredProducts.length === 0 && (
          <div className="bg-white p-12 text-center border border-neutral-200 max-w-lg mx-auto my-12">
            <Search className="w-8 h-8 text-neutral-300 mx-auto mb-4" />
            <h3 className="font-serif text-2xl text-neutral-950 font-normal mb-2">
              No Creations Found
            </h3>
            <p className="text-xs sm:text-sm font-sans text-neutral-500 leading-relaxed mb-6">
              We couldn&rsquo;t find any flacon matching &ldquo;{searchQuery}&rdquo;. Reset your criteria to explore our inaugural extraits.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedTab('all');
              }}
              className="px-7 py-3 bg-neutral-950 text-white text-[11px] font-sans uppercase tracking-[0.2em] font-medium hover:bg-neutral-800 transition-colors"
            >
              Reset Archives
            </button>
          </div>
        )}

        {/* SECTION 1: AVAILABLE LAUNCH PERFUMES */}
        {liveProducts.length > 0 && (
          <div className="mb-16">
            <div className="flex items-end justify-between mb-8 pb-4 border-b border-neutral-200">
              <div>
                <span className="text-[10px] font-sans uppercase tracking-[0.28em] text-neutral-400 block mb-1">
                  READY FOR DISPATCH
                </span>
                <h2 className="font-serif text-2xl sm:text-3xl text-neutral-950 font-normal">
                  Inaugural Extraits
                </h2>
              </div>
              <span className="hidden sm:inline-block text-[10px] font-sans uppercase tracking-[0.2em] text-neutral-700 border border-neutral-200 bg-white px-3 py-1.5">
                In Stock • Complimentary Courier
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {liveProducts.map((prod) => {
                const wishlisted = isWishlisted(prod.slug);
                const isAdded = addedSlug === prod.slug;

                return (
                  <div
                    key={prod.id}
                    className="group bg-white border border-neutral-200 hover:border-neutral-950 p-6 sm:p-8 flex flex-col justify-between transition-all duration-500 shadow-[0_2px_15px_-4px_rgba(0,0,0,0.02)]"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-4">
                        <span className="text-[9.5px] font-sans font-medium uppercase tracking-[0.22em] px-2.5 py-1 bg-[#FBFBFA] border border-neutral-200 text-neutral-700">
                          {prod.code} • {prod.badge}
                        </span>
                        <button
                          type="button"
                          onClick={() => toggleWishlist(prod.slug)}
                          aria-label="Save to Wishlist"
                          className="p-2 text-neutral-400 hover:text-black transition-colors"
                        >
                          <Heart
                            className={cn(
                              'w-4 h-4',
                              wishlisted && 'fill-neutral-950 text-neutral-950'
                            )}
                          />
                        </button>
                      </div>

                      <Link
                        href={`/product/${prod.slug}`}
                        className="block relative w-full aspect-[4/3] overflow-hidden bg-[#F7F7F6] mb-6 group/img"
                      >
                        <Image
                          src={prod.image}
                          alt={prod.name}
                          fill
                          sizes="(max-width: 768px) 100vw, 50vw"
                          className="object-cover object-center transition-transform duration-700 group-hover/img:scale-103"
                        />
                      </Link>

                      <span className="text-[10px] font-sans uppercase tracking-[0.24em] text-neutral-400 block mb-1">
                        {prod.subtitle}
                      </span>
                      <Link href={`/product/${prod.slug}`}>
                        <h3 className="font-serif text-3xl text-neutral-950 font-normal hover:text-neutral-700 transition-colors mb-1">
                          {prod.name}
                        </h3>
                      </Link>
                      <span className="text-xs font-sans text-neutral-500 block mb-4">
                        {prod.concentration}
                      </span>

                      <div className="p-4 bg-[#FBFBFA] border border-neutral-200/80 text-xs font-sans text-neutral-700 mb-6">
                        <span className="text-[9px] uppercase tracking-[0.22em] text-neutral-400 font-semibold block mb-1">
                          KEY OLFACTORY ACCORDS
                        </span>
                        <span className="text-neutral-800 block">{prod.notes}</span>
                        <div className="flex items-center gap-4 mt-2.5 pt-2.5 border-t border-neutral-200/70 text-[10px] uppercase tracking-[0.16em] text-neutral-500">
                          <span>Longevity: <strong className="text-neutral-900">{prod.longevity}</strong></span>
                          <span>•</span>
                          <span>Concentration: <strong className="text-neutral-900">30% Extrait</strong></span>
                        </div>
                      </div>
                    </div>

                    <div className="pt-4 border-t border-neutral-150 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div>
                        <div className="flex items-baseline gap-2.5">
                          <span className="font-serif text-2xl text-neutral-950 font-normal">
                            ₹{prod.price.toLocaleString('en-IN')}
                          </span>
                          <span className="text-xs font-sans line-through text-neutral-400">
                            ₹{prod.originalPrice.toLocaleString('en-IN')}
                          </span>
                        </div>
                        <span className="text-[10px] font-sans uppercase tracking-[0.16em] text-neutral-400">
                          Complimentary Express Courier
                        </span>
                      </div>

                      <div className="flex items-center gap-2.5">
                        <Link
                          href={`/product/${prod.slug}`}
                          className="px-5 py-3 border border-neutral-300 text-[11px] font-sans uppercase tracking-[0.18em] font-medium text-neutral-900 hover:border-black transition-colors"
                        >
                          Inspect
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleAddToCart(prod)}
                          disabled={isAdded}
                          className={cn(
                            'inline-flex items-center gap-2 px-6 py-3 text-[11px] font-sans uppercase tracking-[0.18em] font-medium transition-all cursor-pointer',
                            isAdded
                              ? 'bg-neutral-800 text-white'
                              : 'bg-neutral-950 text-white hover:bg-neutral-800'
                          )}
                        >
                          {isAdded ? (
                            <>
                              <Check className="w-3.5 h-3.5" />
                              <span>Reserved</span>
                            </>
                          ) : (
                            <>
                              <ShoppingBag className="w-3.5 h-3.5" />
                              <span>Add to Bag</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* SECTION 2: THE PRIVATE VAULT */}
        {upcomingProducts.length > 0 && (
          <div className="bg-[#0C0C0C] text-white border border-neutral-800 p-8 sm:p-12">
            <div className="max-w-2xl mb-10">
              <span className="text-[10px] font-sans uppercase tracking-[0.3em] text-neutral-400 font-medium block mb-2">
                CONFIDENTIAL ARCHIVES
              </span>
              <h2 className="font-serif text-3xl text-white font-normal mb-2">
                The Private Vault — Forthcoming Releases
              </h2>
              <p className="text-xs sm:text-sm font-sans text-neutral-400 leading-relaxed">
                Small-batch extraits currently undergoing 60-day slow maceration inside our atelier.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {upcomingProducts.map((vault) => (
                <div
                  key={vault.id}
                  className="bg-neutral-900/70 border border-neutral-800 p-6 flex flex-col justify-between hover:border-neutral-600 transition-colors"
                >
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-[9px] font-sans uppercase tracking-[0.22em] text-neutral-400 flex items-center gap-1.5">
                        <Lock className="w-3 h-3" />
                        {vault.code}
                      </span>
                      <span className="text-[9px] font-sans uppercase tracking-[0.2em] text-neutral-300 bg-neutral-800 px-2.5 py-0.5">
                        {vault.launchDate}
                      </span>
                    </div>

                    <h3 className="font-serif text-xl font-normal text-white mb-1">
                      {vault.name}
                    </h3>
                    <span className="text-[11px] font-sans text-neutral-400 block mb-3">
                      {vault.concentration}
                    </span>
                    <p className="text-xs font-sans text-neutral-400 leading-relaxed mb-5">
                      <strong className="text-neutral-200 font-medium">Accords:</strong> {vault.notes}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-neutral-800 flex items-center justify-between">
                    <span className="text-[10px] font-sans uppercase tracking-[0.18em] text-neutral-500">
                      Private Waitlist
                    </span>
                    <Link
                      href="/#newsletter"
                      className="text-[11px] font-sans uppercase tracking-[0.18em] text-white hover:text-neutral-300 transition-colors inline-flex items-center gap-1"
                    >
                      <span>Notify Me</span>
                      <ArrowRight className="w-3 h-3" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </Container>
    </div>
  );
}

export default function ShopPage() {
  return (
    <Suspense
      fallback={
        <div className="w-full min-h-[60vh] flex items-center justify-center bg-[#FBFBFA]">
          <div className="w-7 h-7 border border-neutral-950 border-t-transparent rounded-full animate-spin" />
        </div>
      }
    >
      <ShopContent />
    </Suspense>
  );
}
