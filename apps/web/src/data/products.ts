export interface ProductGalleryItem {
  src: string;
  alt: string;
  label: string;
}

export interface ProductStoryPillar {
  title: string;
  desc: string;
}

export interface ProductDetailData {
  id: string;
  slug: 'high-class' | 'black' | 'the-inaugural-duet';
  name: string;
  brand: string;
  category: string;
  concentration: string;
  tagline: string;
  headline: string;
  description: string;
  brandPositioning: string;
  badge: string;
  occasions: string[];
  targetAudience: string[];
  personality: string[];
  bottleDetails: string;
  availableSizes: string[];
  price: number;
  mrp?: number;
  pricePlaceholder: string;
  stockStatus: string;
  stock?: number;
  isAvailable: boolean;
  isBundle?: boolean;
  bundleProductSlugs?: ('high-class' | 'black')[];
  palette: {
    primary: string;
    accent: string;
    badgeBg: string;
    badgeText: string;
    themeMode: 'burgundy' | 'dark';
  };
  gallery: ProductGalleryItem[];
  counterpart: {
    slug: 'high-class' | 'black' | 'the-inaugural-duet';
    name: string;
    relation: string;
    category: string;
    description: string;
    image: string;
  };
  story: {
    eyebrow: string;
    title: string;
    paragraphs: string[];
    pillars: ProductStoryPillar[];
    quote: string;
  };
  presentation: {
    flaconSpecs: string;
    atomiserSpecs: string;
    packagingSpecs: string;
    batchNote: string;
  };
  specsTable: {
    label: string;
    value: string;
  }[];
  faqs: {
    question: string;
    answer: string;
  }[];
}

export const SITE_URL = 'https://unsulid.com';
export const BRAND_NAME = 'UNSULID HIGH CLASS';
export const HOUSE_NAME = 'UNSULID® Fine Fragrances';
export const DUET_BUNDLE_PRICE = 2599;

export const PRIVATE_VAULT_UPCOMING = {
  collectionName: 'The Private Vault',
  status: 'Unpublished • Forthcoming Collection',
  editions: ['ROYAL OUD', 'VELVET ROSE', 'IMPERIAL AMBER'],
} as const;

export const productsData: Record<'high-class' | 'black' | 'the-inaugural-duet', ProductDetailData> = {
  'high-class': {
    id: 'prod_high_class',
    slug: 'high-class',
    name: 'HIGH CLASS',
    brand: BRAND_NAME,
    category: 'Everyday Eau de Parfum',
    concentration: 'Eau de Parfum (EDP)',
    tagline: 'Everyday Eau de Parfum • Daily Wear',
    headline: 'Make Every Day Your Signature.',
    description:
      'Meet HIGH CLASS, a refined Eau de Parfum expression crafted for moments that deserve quiet elegance across your everyday routine.',
    brandPositioning:
      'A sophisticated everyday Eau de Parfum identity designed for college, office, meetings, and daily refinement across India.',
    badge: 'LAUNCH EDITION',
    occasions: ['College', 'Office', 'Daily Wear', 'Casual Outings', 'Meetings'],
    targetAudience: [
      'Students & campus wearers seeking a refined daily signature',
      'Corporate professionals & executives in enclosed workspaces',
      'Everyday fragrance enthusiasts in India seeking accessible luxury',
    ],
    personality: ['Sophisticated', 'Refined', 'Modern', 'Confident', 'Clean', 'Daytime Ready'],
    bottleDetails:
      'Frosted architectural glass flacon with matte black cap, textured ivory front label bearing the UN monogram, and black side spine.',
    availableSizes: ['50 ml Eau de Parfum'],
    price: 1499,
    mrp: 1499,
    pricePlaceholder: '₹1,499',
    stockStatus: 'In Stock • Launch Edition',
    isAvailable: true,
    palette: {
      primary: '#08090B',
      accent: '#08090B',
      badgeBg: 'bg-[#08090B]',
      badgeText: 'text-[#FAF8F3]',
      themeMode: 'burgundy',
    },
    gallery: [
      {
        src: '/images/products/high-class-quiet-luxury.jpg',
        alt: 'UNSULID HIGH CLASS 50ml Eau de Parfum editorial studio bottle view',
        label: 'Studio View',
      },
      {
        src: '/images/products/high-class-front.jpg',
        alt: 'UNSULID HIGH CLASS 50ml Eau de Parfum architectural bottle front view',
        label: 'Front Flacon',
      },
      {
        src: '/images/products/high-class-closeup.jpg',
        alt: 'UNSULID HIGH CLASS glass typography and atomiser cap detail',
        label: 'Glass Detail',
      },
      {
        src: '/images/products/high-class-lifestyle.jpg',
        alt: 'UNSULID HIGH CLASS 50ml Eau de Parfum everyday lifestyle view',
        label: 'Lifestyle',
      },
    ],
    counterpart: {
      slug: 'black',
      name: 'BLACK',
      relation: 'The Evening Counterpart',
      category: 'Evening Eau de Parfum',
      description:
        'A bold Eau de Parfum identity tailored for evenings, celebrations, and memorable nocturnal entrances.',
      image: '/images/products/black-quiet-luxury.jpg',
    },
    story: {
      eyebrow: 'DAYTIME SOPHISTICATION',
      title: 'Poise in Motion, Composure in Presence',
      paragraphs: [
        'HIGH CLASS is formulated as an accessible luxury Eau de Parfum created specifically for daily routines—bridging the gap between fleeting everyday sprays and high-markup imported designer bottles.',
        'Whether stepping into university classrooms, corporate boardrooms, or daytime social plans across India, HIGH CLASS offers balanced everyday refinement designed to sit comfortably in close spaces.',
      ],
      pillars: [
        {
          title: 'Office & Boardroom',
          desc: 'Composure-first daytime character suited to structured workdays and professional meetings.',
        },
        {
          title: 'College & Daily Wear',
          desc: 'Modern, approachable elegance that complements everyday wardrobe essentials effortlessly.',
        },
        {
          title: 'Casual Gatherings',
          desc: 'Clean, confident presence designed for daytime outings, travel, and daytime events.',
        },
      ],
      quote:
        '“True poise never rushes for attention. It settles naturally into how you carry the room.”',
    },
    presentation: {
      flaconSpecs:
        'Architectural rectangular frosted glass flacon finished with a weighted matte black cap and minimalist UN monogram typography.',
      atomiserSpecs:
        'Precision fine-mist pump engineered for even, controlled dispersion across pulse points.',
      packagingSpecs:
        'Protective minimalist outer presentation housing designed for safe pan-India transit from our Surat dispatch hub.',
      batchNote:
        'Dispatched directly to customers across India without retail middlemen markups.',
    },
    specsTable: [
      { label: 'Brand', value: BRAND_NAME },
      { label: 'Product Name', value: 'HIGH CLASS' },
      { label: 'Concentration', value: 'Eau de Parfum (EDP)' },
      { label: 'Bottle Volume', value: '50 ml' },
      { label: 'Recommended Wear', value: 'Daytime • Office • College • Daily Wear' },
      { label: 'Price (INR)', value: '₹1,499 (Inclusive of taxes)' },
      { label: 'Dispatch Origin', value: 'Surat, Gujarat, India' },
    ],
    faqs: [
      {
        question: 'What concentration and bottle size is UNSULID HIGH CLASS?',
        answer:
          'UNSULID HIGH CLASS is bottled as a 50 ml Eau de Parfum (EDP), designed as an everyday signature fragrance for Indian daytime wear.',
      },
      {
        question: 'Where and how can I wear UNSULID HIGH CLASS?',
        answer:
          'HIGH CLASS is built for everyday refinement across Indian weather — suited to office, university campus, meetings, daytime outings, and evening wear.',
      },
      {
        question: 'How should I apply HIGH CLASS Eau de Parfum?',
        answer:
          'Spray cleanly onto moisturized pulse points such as the sides of the neck, collarbones, and inner wrists without rubbing the skin afterward so the fragrance settles naturally.',
      },
      {
        question: 'How is Batch 01 fulfilled and shipped across India?',
        answer:
          'Every bottle of UNSULID HIGH CLASS ships directly from our Surat, Gujarat dispatch hub with Pan-India express delivery, complimentary shipping over ₹999, and a 7-day unopened return guarantee.',
      },
    ],
  },

  black: {
    id: 'prod_black',
    slug: 'black',
    name: 'BLACK',
    brand: BRAND_NAME,
    category: 'Evening Eau de Parfum',
    concentration: 'Eau de Parfum (EDP)',
    tagline: 'Evening Eau de Parfum • Party & Night Wear',
    headline: 'Own Every Entrance.',
    description:
      'Meet BLACK, a bold Eau de Parfum expression created for evenings, celebrations, nightlife, and memorable entrances.',
    brandPositioning:
      'A bold evening Eau de Parfum identity built for celebrations, night events, and confident individuality across India.',
    badge: 'NOCTURNAL STATEMENT',
    occasions: ['Parties', 'Evening Outings', 'Celebrations', 'Special Occasions', 'Nightlife'],
    targetAudience: [
      'Young adults and style-forward wearers heading out after dusk',
      'Professionals transitioning from evening dinners to celebrations',
      'Individuals seeking a confident signature for night occasions',
    ],
    personality: ['Bold', 'Nocturnal', 'Confident', 'Modern', 'Structured', 'Presence-Driven'],
    bottleDetails:
      'Dark smoked obsidian architectural glass flacon with matte black cylindrical cap and stark monochrome UN monogram label.',
    availableSizes: ['50 ml Eau de Parfum'],
    price: 1699,
    mrp: 1699,
    pricePlaceholder: '₹1,699',
    stockStatus: 'In Stock • Launch Edition',
    isAvailable: true,
    palette: {
      primary: '#08090B',
      accent: '#08090B',
      badgeBg: 'bg-[#08090B]',
      badgeText: 'text-[#FAF8F3]',
      themeMode: 'dark',
    },
    gallery: [
      {
        src: '/images/products/black-quiet-luxury.jpg',
        alt: 'UNSULID BLACK 50ml Eau de Parfum dark obsidian glass bottle front view',
        label: 'Front View',
      },
      {
        src: '/images/products/inaugural-duet.jpg',
        alt: 'UNSULID BLACK paired with HIGH CLASS 50ml Eau de Parfum bottles',
        label: 'The Duet View',
      },
    ],
    counterpart: {
      slug: 'high-class',
      name: 'HIGH CLASS',
      relation: 'The Daytime Counterpart',
      category: 'Everyday Eau de Parfum',
      description:
        'A refined everyday Eau de Parfum crafted for office, campus, and daytime composure.',
      image: '/images/products/high-class-quiet-luxury.jpg',
    },
    story: {
      eyebrow: 'NOCTURNAL STATEMENT',
      title: 'Dark Poise for Unforgettable Evenings',
      paragraphs: [
        'BLACK was shaped for hours after sunset—when lighting dims, celebrations gather momentum, and your evening presence deserves a focused Eau de Parfum signature.',
        'Built as the deliberate nocturnal counterpart to HIGH CLASS, BLACK pairs dark architectural glass with an expressive evening profile tailored for parties, weddings, dinners, and special nights across India.',
      ],
      pillars: [
        {
          title: 'Parties & Nightlife',
          desc: 'Designed to stand out comfortably across vibrant indoor and evening social settings.',
        },
        {
          title: 'Celebrations & Galas',
          desc: 'Monochrome poise that complements structured evening attire and festive occasions.',
        },
        {
          title: 'After-Hours Transition',
          desc: 'Crafted to follow HIGH CLASS seamlessly from weekday twilight into late evening.',
        },
      ],
      quote:
        '“Where daytime asks for clarity, the night rewards unmistakable conviction.”',
    },
    presentation: {
      flaconSpecs:
        'Dark tinted architectural rectangular glass bottle with matte black cap and embossed UN BLACK label.',
      atomiserSpecs:
        'Fine-mist precision atomiser calibrated for clean, consistent evening application.',
      packagingSpecs:
        'Secure cushioned packaging dispatched directly from UNSULID’s Surat logistics hub across India.',
      batchNote:
        'Packaged direct-to-consumer at ₹1,699 without traditional luxury retail markups.',
    },
    specsTable: [
      { label: 'Brand', value: BRAND_NAME },
      { label: 'Product Name', value: 'BLACK' },
      { label: 'Concentration', value: 'Eau de Parfum (EDP)' },
      { label: 'Bottle Volume', value: '50 ml' },
      { label: 'Recommended Wear', value: 'Evening • Parties • Celebrations • Nightlife' },
      { label: 'Price (INR)', value: '₹1,699 (Inclusive of taxes)' },
      { label: 'Dispatch Origin', value: 'Surat, Gujarat, India' },
    ],
    faqs: [
      {
        question: 'What is the concentration and bottle size of UNSULID BLACK?',
        answer:
          'UNSULID BLACK is a 50 ml Eau de Parfum (EDP) specifically styled for evening wear, parties, celebrations, and night occasions.',
      },
      {
        question: 'Can I pair BLACK with HIGH CLASS as a day-to-night wardrobe?',
        answer:
          'Yes. HIGH CLASS is designed for daytime routines and BLACK is built for evenings. Ordering The Inaugural Duet gives you both full-size 50 ml Eau de Parfum bottles together for ₹2,599.',
      },
      {
        question: 'How should BLACK be stored in Indian weather?',
        answer:
          'Store your Eau de Parfum bottle upright in a cool, dry place away from direct sunlight and bathroom humidity to keep the fragrance stable over time.',
      },
      {
        question: 'What shipping and return terms apply in India?',
        answer:
          'Orders above ₹999 qualify for complimentary Pan-India express shipping from Surat, Gujarat. Unopened, factory-sealed bottles can be returned within 7 days, and any transit damage reported within 48 hours receives a free replacement.',
      },
    ],
  },

  'the-inaugural-duet': {
    id: 'bundle_inaugural_duet',
    slug: 'the-inaugural-duet',
    name: 'THE INAUGURAL DUET',
    brand: BRAND_NAME,
    category: '2-Bottle Eau de Parfum Set',
    concentration: 'Eau de Parfum (EDP) • 2 × 50 ml',
    tagline: 'HIGH CLASS (50 ml) + BLACK (50 ml) • Complete Wardrobe',
    headline: 'Daytime Composure Meets Nocturnal Presence.',
    description:
      'The Inaugural Duet pairs both full-size UNSULID 50 ml Eau de Parfum bottles—HIGH CLASS for everyday wear and BLACK for evening occasions—together at ₹2,599.',
    brandPositioning:
      'Two full-size 50 ml Eau de Parfum bottles (HIGH CLASS + BLACK) packaged for a complete day-to-night Indian fragrance wardrobe and luxury gifting.',
    badge: '2-BOTTLE BUNDLE • SAVE ₹599',
    occasions: ['Day to Night', 'Corporate Gifting', 'Weddings', 'Everyday & Party', 'Travel'],
    targetAudience: [
      'Shoppers building a versatile 2-bottle daytime and evening wardrobe',
      'Gift buyers looking for two full-size luxury Eau de Parfum bottles under ₹3,000',
      'Existing HIGH CLASS or BLACK fans upgrading to both inaugural editions',
    ],
    personality: ['Versatile', 'Gift-Ready', 'Balanced', 'Day & Night'],
    bottleDetails:
      'Includes two separate full-size 50 ml architectural Eau de Parfum bottles: 1 × UNSULID HIGH CLASS (50 ml EDP) and 1 × UNSULID BLACK (50 ml EDP).',
    availableSizes: ['2 × 50 ml Eau de Parfum (HIGH CLASS + BLACK)'],
    price: DUET_BUNDLE_PRICE,
    mrp: 3198,
    pricePlaceholder: '₹2,599',
    stockStatus: 'In Stock • 2 Bottles Included',
    isAvailable: true,
    isBundle: true,
    bundleProductSlugs: ['high-class', 'black'],
    palette: {
      primary: '#08090B',
      accent: '#08090B',
      badgeBg: 'bg-[#08090B]',
      badgeText: 'text-[#FAF8F3]',
      themeMode: 'dark',
    },
    gallery: [
      {
        src: '/images/products/inaugural-duet.jpg',
        alt: 'UNSULID The Inaugural Duet two-bottle set: HIGH CLASS 50ml EDP and BLACK 50ml EDP',
        label: '2-Bottle Set',
      },
      {
        src: '/images/products/high-class-quiet-luxury.jpg',
        alt: 'UNSULID HIGH CLASS 50ml Eau de Parfum bottle included in The Inaugural Duet',
        label: 'HIGH CLASS (50 ml)',
      },
      {
        src: '/images/products/black-quiet-luxury.jpg',
        alt: 'UNSULID BLACK 50ml Eau de Parfum bottle included in The Inaugural Duet',
        label: 'BLACK (50 ml)',
      },
    ],
    counterpart: {
      slug: 'high-class',
      name: 'HIGH CLASS',
      relation: 'Also Available Individually',
      category: 'Everyday Eau de Parfum',
      description:
        'Prefer just the daytime signature? Order HIGH CLASS individually in a single 50 ml Eau de Parfum flacon.',
      image: '/images/products/high-class-quiet-luxury.jpg',
    },
    story: {
      eyebrow: 'THE COMPLETE WARDROBE',
      title: 'Two Distinct Expressions, One Cohesive Set',
      paragraphs: [
        'Your fragrance needs shift between 9:00 AM meetings and 9:00 PM celebrations. The Inaugural Duet brings both UNSULID Eau de Parfum expressions—HIGH CLASS (50 ml, ₹1,499 individually) and BLACK (50 ml, ₹1,699 individually)—together for ₹2,599.',
        'Adding The Inaugural Duet places both individual 50 ml bottles into your cart and deducts inventory from each bottle honestly, automatically saving ₹599 on the pair.',
      ],
      pillars: [
        {
          title: 'Two Full 50 ml Bottles',
          desc: 'Includes 1 × HIGH CLASS 50 ml EDP and 1 × BLACK 50 ml EDP — never a miniature or single bottle.',
        },
        {
          title: 'Verified Bundle Value',
          desc: 'Individual combined price is ₹3,198 (₹1,499 + ₹1,699); the bundle is priced at ₹2,599.',
        },
        {
          title: 'Ready for Gifting',
          desc: 'Ideal for weddings, festive gifting, corporate milestones, or your own day-to-night rotation.',
        },
      ],
      quote:
        '“One bottle anchors your day; the second defines your night.”',
    },
    presentation: {
      flaconSpecs:
        'Two full-size 50 ml architectural glass bottles: frosted HIGH CLASS and smoked obsidian BLACK.',
      atomiserSpecs:
        'Precision fine-mist pumps fitted on both 50 ml Eau de Parfum bottles.',
      packagingSpecs:
        'Safely cushioned for insured pan-India courier dispatch from our Surat facility.',
      batchNote:
        'Bundle discount of ₹599 applies automatically whenever matched pairs of HIGH CLASS + BLACK are in your cart.',
    },
    specsTable: [
      { label: 'Brand', value: BRAND_NAME },
      { label: 'Set Name', value: 'THE INAUGURAL DUET' },
      { label: 'Contents', value: '1 × HIGH CLASS (50 ml EDP) + 1 × BLACK (50 ml EDP)' },
      { label: 'Total Volume', value: '100 ml across 2 bottles' },
      { label: 'Bundle Price (INR)', value: '₹2,599 (Save ₹599 vs. ₹3,198 separately)' },
      { label: 'Availability', value: 'Ships across India (Complimentary Express Courier)' },
    ],
    faqs: [
      {
        question: 'What exactly do I receive when ordering The Inaugural Duet for ₹2,599?',
        answer:
          'You receive two full-size 50 ml Eau de Parfum bottles: one bottle of UNSULID HIGH CLASS and one bottle of UNSULID BLACK (100 ml total across 2 bottles).',
      },
      {
        question: 'How does The Inaugural Duet show up in my cart and order summary?',
        answer:
          'Both individual 50 ml bottles (HIGH CLASS at ₹1,499 and BLACK at ₹1,699) are added to your cart so inventory is accurately reserved for each scent, and a ₹599 bundle savings is automatically applied so your subtotal is ₹2,599.',
      },
      {
        question: 'Are shipping charges included on The Inaugural Duet?',
        answer:
          'Yes. Since ₹2,599 exceeds the ₹999 complimentary shipping threshold, Prepaid express courier delivery across India is free (optional COD carries the standard ₹50 COD handling fee).',
      },
    ],
  },
};

export const getProductBySlug = (slug: string): ProductDetailData | undefined => {
  return productsData[slug as 'high-class' | 'black' | 'the-inaugural-duet'];
};

export const getAllProductSlugs = (): string[] => {
  return Object.keys(productsData);
};
