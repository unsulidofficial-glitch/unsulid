import React from 'react';
import Link from 'next/link';
import Container from '@/components/ui/Container';

export interface HomeFAQItem {
  question: string;
  answer: string;
}

export const homeFaqs: HomeFAQItem[] = [
  {
    question: 'What is UNSULID?',
    answer:
      'UNSULID (also known as UNSULID HIGH CLASS) is an Indian direct-to-consumer luxury perfume brand. Official collections and orders are fulfilled exclusively through https://unsulid.com.',
  },
  {
    question: 'Which official UNSULID perfumes are currently available in India?',
    answer:
      'UNSULID offers two active 50 ml Eau de Parfum creations—HIGH CLASS (₹1,499) for daytime composure and BLACK (₹1,699) for evening presence—plus The Inaugural Duet bundle containing both full-size 50 ml bottles for ₹2,599.',
  },
  {
    question: 'How do I verify I am on the official UNSULID website?',
    answer:
      'The official UNSULID storefront is https://unsulid.com. Orders ship directly from Surat, Gujarat with live order tracking, Razorpay prepaid checkout, Cash on Delivery (COD), and customer support via concierge@unsulid.com.',
  },
  {
    question: 'Does UNSULID ship luxury fragrances across India?',
    answer:
      'Yes. UNSULID ships pan-India from Surat, Gujarat with complimentary shipping on orders above ₹999 (meaning BLACK, HIGH CLASS, and The Inaugural Duet all qualify for free delivery) and a 7-day return policy on unopened factory-sealed bottles.',
  },
  {
    question: 'Does UNSULID have upcoming collections beyond HIGH CLASS and BLACK?',
    answer:
      'Yes. Beyond our active inaugural releases (HIGH CLASS, BLACK, and The Inaugural Duet), upcoming reserve editions under The Private Vault remain unpublished until official release.',
  },
];

export default function HomeFAQSection() {
  return (
    <section
      aria-label="UNSULID Brand & Fragrance Frequently Asked Questions"
      className="w-full py-16 sm:py-20 bg-[#FAF8F3] text-[#08090B] border-b border-[#08090B]/10"
    >
      <Container>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          <div data-reveal="left" className="lg:col-span-4">
            <span className="inline-flex items-center gap-2 text-[10px] sm:text-[11px] font-mono uppercase tracking-[0.26em] text-[#08090B]/65 font-semibold mb-3">
              <span className="w-2 h-2 rounded-full bg-[#08090B] animate-unsulid-dot" />
              <span>BRAND KNOWLEDGE &amp; FAQ</span>
            </span>

            <h2 className="font-serif text-3xl sm:text-4xl text-[#08090B] font-semibold tracking-tight leading-[1.12] mb-4">
              About UNSULID India
            </h2>

            <p className="font-sans text-xs sm:text-sm text-[#08090B]/70 leading-relaxed mb-6">
              Clear answers about the official{' '}
              <strong className="text-[#08090B]">UNSULID</strong> fragrance house, pricing in INR, pan-India dispatch, and active Eau de Parfum editions.
            </p>

            <div className="flex flex-wrap gap-3">
              <Link
                href="/shop"
                className="luxury-sheen-btn inline-flex items-center px-5 py-2.5 rounded-full bg-[#08090B] text-[#FAF8F3] font-mono text-[10px] uppercase tracking-[0.18em] font-semibold hover:bg-[#17191E] transition-colors"
              >
                Shop UNSULID
              </Link>
              <Link
                href="/journal"
                className="inline-flex items-center px-5 py-2.5 rounded-full border border-[#08090B]/25 text-[#08090B] font-mono text-[10px] uppercase tracking-[0.18em] font-semibold hover:border-[#08090B] transition-colors"
              >
                Fragrance Journal
              </Link>
            </div>
          </div>

          <div data-reveal="right" className="lg:col-span-8 space-y-3">
            {homeFaqs.map((faq) => (
              <details
                key={faq.question}
                open
                className="group rounded-2xl bg-white border border-[#08090B]/12 px-5 py-4 sm:px-6 sm:py-5 transition-colors hover:border-[#08090B]/30"
              >
                <summary className="list-none cursor-pointer flex items-center justify-between gap-4 font-serif text-lg sm:text-xl font-semibold text-[#08090B]">
                  <span>{faq.question}</span>
                  <span
                    aria-hidden="true"
                    className="w-2.5 h-2.5 rounded-full bg-[#08090B]/20 group-open:bg-[#08090B] shrink-0 transition-colors"
                  />
                </summary>
                <p className="mt-3 font-sans text-xs sm:text-sm text-[#08090B]/75 leading-relaxed">
                  {faq.answer}
                </p>
              </details>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}
