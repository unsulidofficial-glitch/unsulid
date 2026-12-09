import {
  DUET_BUNDLE_PRICE,
  ProductDetailData,
  SITE_URL,
  getAllProductSlugs,
  getProductBySlug,
  productsData,
} from '@/data/products';

export interface BackendApiProduct {
  id: string;
  name: string;
  slug: string;
  description: string;
  mrp: number;
  sellingPrice: number;
  discountPrice?: number | null;
  status: string;
  category: string;
  bottleSize: string;
  isPurchasable: boolean;
  stock: number;
  images?: { id: string; url: string; altText?: string; isPrimary?: boolean }[];
}

function getServerApiBase(): string {
  return (
    process.env.INTERNAL_BACKEND_URL?.replace(/\/$/, '') ||
    process.env.BACKEND_URL?.replace(/\/$/, '') ||
    process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, '') ||
    'http://localhost:3000'
  );
}

export function getCanonicalUrl(path: string = '/'): string {
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return normalized === '/' ? SITE_URL : `${SITE_URL}${normalized}`;
}

export async function fetchBackendActiveProducts(): Promise<BackendApiProduct[]> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 2500);
    const res = await fetch(`${getServerApiBase()}/api/products`, {
      signal: controller.signal,
      next: { revalidate: 60 },
    });
    clearTimeout(timer);

    if (!res.ok) return [];
    const json = await res.json();
    if (!json?.success || !Array.isArray(json.products)) return [];
    return json.products;
  } catch {
    return [];
  }
}

function mergeProductWithBackend(
  base: ProductDetailData,
  apiMap: Map<string, BackendApiProduct>,
): ProductDetailData {
  if (base.isBundle) {
    const hcApi = apiMap.get('high-class');
    const blackApi = apiMap.get('black');
    const hcUnit = hcApi
      ? Number(
          hcApi.discountPrice && hcApi.discountPrice < hcApi.sellingPrice
            ? hcApi.discountPrice
            : hcApi.sellingPrice,
        )
      : productsData['high-class'].price;
    const blackUnit = blackApi
      ? Number(
          blackApi.discountPrice && blackApi.discountPrice < blackApi.sellingPrice
            ? blackApi.discountPrice
            : blackApi.sellingPrice,
        )
      : productsData.black.price;

    const hcStock = hcApi ? hcApi.stock : undefined;
    const blackStock = blackApi ? blackApi.stock : undefined;
    const inStock =
      hcApi && blackApi
        ? hcApi.status === 'ACTIVE' &&
          blackApi.status === 'ACTIVE' &&
          hcApi.isPurchasable &&
          blackApi.isPurchasable &&
          hcApi.stock > 0 &&
          blackApi.stock > 0
        : true;

    const minStock =
      typeof hcStock === 'number' && typeof blackStock === 'number'
        ? Math.min(hcStock, blackStock)
        : undefined;

    const combinedCompareAt = hcUnit + blackUnit;

    return {
      ...base,
      price: DUET_BUNDLE_PRICE,
      mrp: combinedCompareAt > DUET_BUNDLE_PRICE ? combinedCompareAt : undefined,
      pricePlaceholder: `₹${DUET_BUNDLE_PRICE.toLocaleString('en-IN')}`,
      stock: minStock,
      isAvailable: inStock,
      stockStatus: inStock ? 'In Stock • 2 Bottles Included' : 'Currently Out of Stock',
    };
  }

  const live = apiMap.get(base.slug);
  if (!live) {
    return base;
  }

  const effectivePrice = Number(
    live.discountPrice && live.discountPrice < live.sellingPrice
      ? live.discountPrice
      : live.sellingPrice,
  );
  const liveMrp = Number(live.mrp || effectivePrice);
  const inStock = live.status === 'ACTIVE' && live.isPurchasable && live.stock > 0;

  return {
    ...base,
    name: live.name || base.name,
    description: live.description || base.description,
    price: effectivePrice,
    mrp: liveMrp > effectivePrice ? liveMrp : undefined,
    pricePlaceholder: `₹${effectivePrice.toLocaleString('en-IN')}`,
    stock: live.stock,
    isAvailable: inStock,
    stockStatus: inStock ? 'In Stock • Launch Edition' : 'Out of Stock',
  };
}

export async function getLiveCatalog(): Promise<{
  highClass: ProductDetailData;
  black: ProductDetailData;
  duet: ProductDetailData;
  allActive: ProductDetailData[];
}> {
  const apiProducts = await fetchBackendActiveProducts();
  const apiMap = new Map<string, BackendApiProduct>();
  for (const p of apiProducts) {
    apiMap.set(p.slug.toLowerCase(), p);
  }

  const highClass = mergeProductWithBackend(productsData['high-class'], apiMap);
  const black = mergeProductWithBackend(productsData.black, apiMap);
  const duet = mergeProductWithBackend(productsData['the-inaugural-duet'], apiMap);

  return {
    highClass,
    black,
    duet,
    allActive: [highClass, black, duet],
  };
}

export async function getLiveProductBySlug(slug: string): Promise<ProductDetailData | undefined> {
  const base = getProductBySlug(slug);
  if (!base) return undefined;
  const apiProducts = await fetchBackendActiveProducts();
  const apiMap = new Map<string, BackendApiProduct>();
  for (const p of apiProducts) {
    apiMap.set(p.slug.toLowerCase(), p);
  }
  return mergeProductWithBackend(base, apiMap);
}

export interface MilestoneData {
  soldBottles: number;
  targetBottles: number;
  percent: number;
  remainingBottles: number;
  unlocked: boolean;
}

const DEFAULT_MILESTONE: MilestoneData = {
  soldBottles: 0,
  targetBottles: 4000,
  percent: 0,
  remainingBottles: 4000,
  unlocked: false,
};

export async function fetchLiveMilestone(): Promise<MilestoneData> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 2500);
    const res = await fetch(`${getServerApiBase()}/api/products/milestone`, {
      signal: controller.signal,
      next: { revalidate: 30 },
    });
    clearTimeout(timer);

    if (!res.ok) return DEFAULT_MILESTONE;
    const json = await res.json();
    if (!json?.success || !json.milestone) return DEFAULT_MILESTONE;
    return json.milestone as MilestoneData;
  } catch {
    return DEFAULT_MILESTONE;
  }
}

export { getAllProductSlugs };

