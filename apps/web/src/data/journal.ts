import { BRAND_NAME } from '@/data/products';

export interface JournalSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
}

export interface JournalArticle {
  slug: string;
  title: string;
  seoTitle: string;
  description: string;
  category: string;
  readTime: string;
  publishedAt: string;
  updatedAt: string;
  heroImage: string;
  heroAlt: string;
  quickAnswer: string;
  sections: JournalSection[];
  comparisonRows?: { label: string; optionA: string; optionB: string }[];
  faqs: { question: string; answer: string }[];
  relatedLinks: { label: string; href: string }[];
}

export const journalArticles: JournalArticle[] = [
  {
    slug: 'edp-eau-de-parfum-guide-india',
    title: 'What Is Eau de Parfum (EDP)? A Complete Guide for Indian Shoppers',
    seoTitle: 'What Is Eau de Parfum (EDP)? Complete Buyer Guide for India',
    description:
      'Understand Eau de Parfum (EDP), how it compares to everyday body sprays and Eau de Toilette in India, and how UNSULID HIGH CLASS formats its 50 ml EDP lineup.',
    category: 'EDP Education',
    readTime: '4 min read',
    publishedAt: '2026-12-01',
    updatedAt: '2026-12-04',
    heroImage: '/images/banners/hero-quiet-luxury.jpg',
    heroAlt: 'UNSULID HIGH CLASS and BLACK 50ml Eau de Parfum bottles',
    quickAnswer:
      'Eau de Parfum (EDP) is a popular fine-fragrance format designed to offer noticeably fuller presence and staying character than lighter Eau de Cologne or body mists, making it well suited to both Indian office days and evening celebrations. Every active bottle from UNSULID HIGH CLASS—HIGH CLASS (50 ml, ₹1,499) and BLACK (50 ml, ₹1,699)—is crafted as an Eau de Parfum.',
    sections: [
      {
        heading: 'Why Eau de Parfum Suits Daily & Evening Wear in India',
        paragraphs: [
          'Indian routines often move quickly between air-conditioned offices or university lecture halls and warm outdoor commutes or late-evening dinners. Light body mists tend to dissipate rapidly in warm conditions, while overly heavy formats can feel overwhelming indoors.',
          'Eau de Parfum (EDP) strikes a versatile middle ground for modern wardrobes: expressive enough to feel memorable, yet balanced for controlled daily spraying.',
        ],
      },
      {
        heading: 'How to Evaluate a Luxury EDP Bottle Beyond Price',
        paragraphs: [
          'Traditional luxury fragrance pricing often reflects layers of international import duties, distributor margins, and retail counter commissions rather than bottle craft alone.',
          'Direct-to-consumer houses such as UNSULID HIGH CLASS ship 50 ml EDP bottles directly from Surat, Gujarat across India—offering HIGH CLASS at ₹1,499, BLACK at ₹1,699, and both full bottles paired in The Inaugural Duet at ₹2,599.',
        ],
        bullets: [
          'Verify clear concentration labeling (Eau de Parfum / EDP) and bottle volume (e.g., 50 ml).',
          'Check transparent pricing in INR without inflated retail intermediaries.',
          'Choose occasion-aligned profiles: one refined scent for daytime and one bold scent for evenings.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Are UNSULID HIGH CLASS and BLACK Eau de Parfum bottles?',
        answer:
          'Yes. Both UNSULID HIGH CLASS (50 ml, ₹1,499) and UNSULID BLACK (50 ml, ₹1,699) are Eau de Parfum (EDP) formulations.',
      },
      {
        question: 'Can I purchase both EDP bottles together at a bundle price?',
        answer:
          'Yes. The Inaugural Duet includes one full-size 50 ml bottle of HIGH CLASS and one full-size 50 ml bottle of BLACK for ₹2,599 (saving ₹599 compared to ₹3,198 individually).',
      },
    ],
    relatedLinks: [
      { label: 'Shop HIGH CLASS (₹1,499)', href: '/product/high-class' },
      { label: 'Shop BLACK (₹1,699)', href: '/product/black' },
      { label: 'Shop The Inaugural Duet (₹2,599)', href: '/product/the-inaugural-duet' },
    ],
  },
  {
    slug: 'high-class-vs-black-day-to-night',
    title: 'Daytime vs Evening Perfumes: Choosing Between HIGH CLASS & BLACK',
    seoTitle: 'HIGH CLASS vs BLACK Perfume: Choosing Day vs Evening EDP in India',
    description:
      'Compare UNSULID HIGH CLASS (₹1,499) and BLACK (₹1,699) side by side—learn which 50 ml Eau de Parfum fits office, college, parties, or day-to-night gifting.',
    category: 'Fragrance Selection',
    readTime: '4 min read',
    publishedAt: '2026-12-01',
    updatedAt: '2026-12-04',
    heroImage: '/images/products/inaugural-duet.jpg',
    heroAlt: 'Side by side comparison of UNSULID HIGH CLASS and BLACK 50ml Eau de Parfum bottles',
    quickAnswer:
      'Choose UNSULID HIGH CLASS (50 ml EDP, ₹1,499) for office days, college, meetings, and polished casual wear. Choose UNSULID BLACK (50 ml EDP, ₹1,699) for parties, evening events, weddings, and nightlife. If you want complete coverage from morning to night, The Inaugural Duet pairs both full 50 ml bottles for ₹2,599.',
    sections: [
      {
        heading: 'When HIGH CLASS Fits Best (Daytime Composure)',
        paragraphs: [
          'In enclosed workspaces, shared classrooms, and daytime meetings, fragrance etiquette favors poise and restraint. Wearing an excessively heavy evening scent at 10:00 AM can feel fatiguing.',
          'HIGH CLASS was created specifically as an everyday Eau de Parfum expression—crafted to feel crisp, approachable, and confident throughout daytime commitments.',
        ],
      },
      {
        heading: 'When BLACK Takes Over (Evening & Celebrations)',
        paragraphs: [
          'After sunset, festive rooms, open-air rooftops, and evening celebrations call for bolder character. BLACK sits inside its dark obsidian architectural bottle as the deliberate nocturnal counterpart to HIGH CLASS.',
        ],
      },
    ],
    comparisonRows: [
      { label: 'Concentration & Size', optionA: '50 ml Eau de Parfum', optionB: '50 ml Eau de Parfum' },
      { label: 'Primary Occasion', optionA: 'Office, College, Daily Wear', optionB: 'Parties, Celebrations, Nightlife' },
      { label: 'Time of Day', optionA: 'Daytime / Morning to Dusk', optionB: 'Evening / Night' },
      { label: 'Bottle Finish', optionA: 'Frosted Architectural Glass', optionB: 'Smoked Obsidian Architectural Glass' },
      { label: 'Price (INR)', optionA: '₹1,499', optionB: '₹1,699' },
    ],
    faqs: [
      {
        question: 'Which UNSULID perfume is better for office wear under ₹2,000?',
        answer:
          'UNSULID HIGH CLASS (50 ml Eau de Parfum, ₹1,499) is specifically positioned for office, college, meetings, and everyday wear.',
      },
      {
        question: 'Which UNSULID perfume is designed for evening parties and nightlife?',
        answer:
          'UNSULID BLACK (50 ml Eau de Parfum, ₹1,699) is tailored for evening outings, parties, celebrations, and night events.',
      },
    ],
    relatedLinks: [
      { label: 'Explore HIGH CLASS', href: '/product/high-class' },
      { label: 'Explore BLACK', href: '/product/black' },
      { label: 'Get Both in The Duet (₹2,599)', href: '/product/the-inaugural-duet' },
    ],
  },
  {
    slug: 'how-to-apply-and-store-perfume-india',
    title: 'How to Apply & Store Eau de Parfum Properly in Warm Indian Climates',
    seoTitle: 'How to Apply & Store Eau de Parfum Properly in India | Perfume Care',
    description:
      'Practical guide on where to apply Eau de Parfum, why rubbing wrists harms evaporation, and how to store 50 ml glass perfume bottles safely in Indian weather.',
    category: 'Perfume Care',
    readTime: '3 min read',
    publishedAt: '2026-12-01',
    updatedAt: '2026-12-04',
    heroImage: '/images/products/high-class-quiet-luxury.jpg',
    heroAlt: 'UNSULID HIGH CLASS 50ml Eau de Parfum glass bottle stored upright',
    quickAnswer:
      'Apply Eau de Parfum onto clean, moisturized pulse points (sides of the neck, collarbones, inner wrists) from 10–15 cm away without rubbing your wrists together. Store bottles upright in a cool, dark cupboard—away from sunny windowsills and humid bathrooms.',
    sections: [
      {
        heading: 'Clean Pulse-Point Application Ritual',
        paragraphs: [
          'Fine fragrance performs most cleanly when applied directly to hydrated skin after showering. Dry skin absorbs fragrance quickly, so applying an unscented moisturizer beforehand helps maintain balanced projection.',
        ],
        bullets: [
          'Hold the fine-mist atomizer roughly 10 to 15 cm from skin when spraying.',
          'Focus on warm pulse zones: sides of the neck, inner wrists, or behind the ears.',
          'Avoid rubbing wrists together after spraying, as friction accelerates evaporation.',
          'Start with 2–3 sprays in enclosed office rooms (HIGH CLASS) or 3–4 sprays for open evening gatherings (BLACK).',
        ],
      },
      {
        heading: 'Proper Perfume Storage in Warm Climates',
        paragraphs: [
          'Heat, direct UV sunlight, and constant humidity fluctuations are the main causes of premature fragrance change. Even decorative bottles perform best when stored thoughtfully inside a wardrobe drawer, dresser cabinet, or protective box.',
        ],
        bullets: [
          'Keep the matte black cap firmly seated whenever not spraying to reduce evaporation.',
          'Keep bottles out of bathrooms where steam shifts temperature rapidly.',
          'Store upright away from direct sunlight and AC vents.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Should I store my UNSULID bottle inside the bathroom?',
        answer:
          'No. Steam and temperature swings inside bathrooms can stress fragrance stability over time. Store bottles upright in a cool, dry bedroom closet or drawer away from sunlight.',
      },
      {
        question: 'Does rubbing my wrists together make perfume last longer?',
        answer:
          'No. Rubbing breaks down delicate opening molecules faster through friction and heat; let the fine mist settle naturally onto clean skin.',
      },
    ],
    relatedLinks: [
      { label: 'Shop All Fragrances', href: '/shop' },
      { label: 'Shipping & Protective Packaging', href: '/shipping' },
      { label: 'Return & Replacement Policy', href: '/refund' },
    ],
  },
  {
    slug: 'luxury-perfume-gifting-india',
    title: 'Luxury Perfume Gifting in India: Choosing a Signature Bottle or Two-Bottle Set',
    seoTitle: 'Luxury Perfume Gifting Guide India | Bottles & Sets Under ₹3,000',
    description:
      'Discover how to gift Eau de Parfum in India for weddings, birthdays, festivals, and corporate milestones—featuring HIGH CLASS, BLACK, and The Inaugural Duet.',
    category: 'Gifting Guide',
    readTime: '3 min read',
    publishedAt: '2026-12-01',
    updatedAt: '2026-12-04',
    heroImage: '/images/products/black-quiet-luxury.jpg',
    heroAlt: 'UNSULID BLACK 50ml Eau de Parfum bottle luxury gift option in India',
    quickAnswer:
      'When gifting luxury perfume without risking a single narrow scent profile, choose clean, versatile Eau de Parfum expressions or a day-and-night duo. UNSULID offers single 50 ml bottles—HIGH CLASS (₹1,499) and BLACK (₹1,699)—plus The Inaugural Duet (₹2,599 for both full-size bottles) with free shipping across India above ₹999.',
    sections: [
      {
        heading: 'Matching the Gift Bottle to the Occasion',
        paragraphs: [
          'Fragrance gifting is memorable because every bottle becomes part of someone’s daily ritual. Pairing gift selection with how the recipient spends their week avoids guesswork.',
        ],
        bullets: [
          'For graduations, new jobs, and everyday professionals: HIGH CLASS (50 ml EDP, ₹1,499).',
          'For anniversaries, wedding receptions, and evening celebrations: BLACK (50 ml EDP, ₹1,699).',
          'For milestone gifting or complete day-to-night coverage: The Inaugural Duet (both 50 ml bottles for ₹2,599).',
        ],
      },
      {
        heading: 'Pan-India Shipping & Seal Assurance for Gifts',
        paragraphs: [
          `${BRAND_NAME} ships all orders directly from Surat, Gujarat with cushioned protective packaging and live order tracking. Orders above ₹999 ship free across India, and unopened factory-sealed bottles qualify for a 7-day return window.`,
        ],
      },
    ],
    faqs: [
      {
        question: 'Is The Inaugural Duet good for wedding or corporate gifting in India?',
        answer:
          'Yes. Priced at ₹2,599 for two full-size 50 ml Eau de Parfum bottles (HIGH CLASS + BLACK), it gives recipients both an everyday scent and an evening scent under ₹3,000 with complimentary Pan-India shipping.',
      },
      {
        question: 'What happens if a gift bottle arrives damaged during courier transit?',
        answer:
          'Report transit damage to concierge@unsulid.com within 48 hours of delivery with unboxing photos, and a free replacement will be dispatched.',
      },
    ],
    relatedLinks: [
      { label: 'Explore The Inaugural Duet (₹2,599)', href: '/product/the-inaugural-duet' },
      { label: 'Browse All Collections', href: '/collections' },
      { label: 'Contact Concierge for Bulk Gifting', href: '/contact' },
    ],
  },
];

export function getJournalArticleBySlug(slug: string): JournalArticle | undefined {
  return journalArticles.find((a) => a.slug === slug);
}

