import React from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import Container from '@/components/ui/Container';
import JsonLd from '@/components/seo/JsonLd';
import { getJournalArticleBySlug, journalArticles } from '@/data/journal';
import { BRAND_NAME, SITE_URL } from '@/data/products';
import { ArrowLeft, ArrowRight, ChevronRight } from 'lucide-react';

export function generateStaticParams() {
  return journalArticles.map((article) => ({
    slug: article.slug,
  }));
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const article = getJournalArticleBySlug(params.slug);
  if (!article) {
    return {
      title: 'Guide Not Found',
      robots: { index: false, follow: false },
    };
  }

  const url = `${SITE_URL}/journal/${article.slug}`;
  return {
    title: article.seoTitle,
    description: article.description,
    alternates: {
      canonical: url,
    },
    openGraph: {
      title: `${article.seoTitle} | ${BRAND_NAME}`,
      description: article.description,
      url,
      siteName: BRAND_NAME,
      locale: 'en_IN',
      type: 'article',
      publishedTime: article.publishedAt,
      modifiedTime: article.updatedAt,
      images: [
        {
          url: `${SITE_URL}${article.heroImage}`,
          alt: article.heroAlt,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: article.seoTitle,
      description: article.description,
      images: [`${SITE_URL}${article.heroImage}`],
    },
  };
}

export default function JournalArticlePage({ params }: { params: { slug: string } }) {
  const article = getJournalArticleBySlug(params.slug);
  if (!article) {
    notFound();
  }

  const articleUrl = `${SITE_URL}/journal/${article.slug}`;

  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Article',
        headline: article.title,
        description: article.description,
        image: `${SITE_URL}${article.heroImage}`,
        datePublished: article.publishedAt,
        dateModified: article.updatedAt,
        inLanguage: 'en-IN',
        mainEntityOfPage: {
          '@type': 'WebPage',
          '@id': articleUrl,
        },
        author: {
          '@type': 'Organization',
          name: BRAND_NAME,
          url: SITE_URL,
        },
        publisher: {
          '@type': 'Organization',
          name: BRAND_NAME,
          logo: {
            '@type': 'ImageObject',
            url: `${SITE_URL}/icon.png`,
          },
        },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
          { '@type': 'ListItem', position: 2, name: 'Journal', item: `${SITE_URL}/journal` },
          { '@type': 'ListItem', position: 3, name: article.title, item: articleUrl },
        ],
      },
      {
        '@type': 'FAQPage',
        mainEntity: article.faqs.map((faq) => ({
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
    <article className="w-full bg-[#FAF8F3] text-[#08090B] py-10 sm:py-16">
      <JsonLd data={schema} />
      <Container className="max-w-4xl">
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs font-sans text-[#52545B] mb-6 overflow-x-auto whitespace-nowrap">
          <Link href="/" className="hover:text-[#08090B]">Home</Link>
          <ChevronRight className="w-3.5 h-3.5 opacity-60 shrink-0" />
          <Link href="/journal" className="hover:text-[#08090B]">Journal</Link>
          <ChevronRight className="w-3.5 h-3.5 opacity-60 shrink-0" />
          <span className="text-[#08090B] font-medium truncate">{article.category}</span>
        </nav>

        <header className="mb-8">
          <div className="flex items-center gap-3 text-xs font-mono uppercase tracking-[0.2em] text-[#52545B] mb-3">
            <span className="px-3 py-1 rounded-full bg-[#08090B] text-[#FAF8F3] font-semibold text-[10px]">
              {article.category}
            </span>
            <span>{article.readTime}</span>
            <span>•</span>
            <span>Updated {article.updatedAt}</span>
          </div>

          <h1 className="font-serif text-3xl sm:text-5xl font-semibold text-[#08090B] tracking-tight leading-tight mb-5">
            {article.title}
          </h1>

          <div className="relative aspect-[16/9] w-full rounded-3xl overflow-hidden bg-[#08090B] border border-[#08090B]/15 mb-8">
            <Image
              src={article.heroImage}
              alt={article.heroAlt}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 896px"
              className="object-cover object-center"
            />
          </div>

          {/* Direct Answer Capsule for Readers & Answer Engines */}
          <div className="p-6 rounded-2xl bg-white border border-[#08090B]/15 shadow-xs">
            <span className="text-[10px] font-mono uppercase tracking-[0.24em] text-[#08090B]/60 font-bold block mb-2">
              QUICK SUMMARY
            </span>
            <p className="font-sans text-sm text-[#08090B] leading-relaxed">
              {article.quickAnswer}
            </p>
          </div>
        </header>

        {/* Article Sections */}
        <div className="space-y-8 mb-12">
          {article.sections.map((section) => (
            <section key={section.heading} className="bg-white rounded-3xl border border-[#E5E2D9] p-6 sm:p-8 shadow-xs">
              <h2 className="font-serif text-2xl sm:text-3xl text-[#08090B] font-normal mb-4">
                {section.heading}
              </h2>
              <div className="space-y-4 font-sans text-sm text-[#52545B] leading-relaxed">
                {section.paragraphs.map((p, idx) => (
                  <p key={idx}>{p}</p>
                ))}
                {section.bullets && (
                  <ul className="list-disc pl-5 space-y-2 pt-2 text-[#08090B]/85">
                    {section.bullets.map((b) => (
                      <li key={b}>{b}</li>
                    ))}
                  </ul>
                )}
              </div>
            </section>
          ))}

          {article.comparisonRows && (
            <section className="bg-white rounded-3xl border border-[#E5E2D9] p-6 sm:p-8 shadow-xs overflow-x-auto">
              <h2 className="font-serif text-2xl sm:text-3xl text-[#08090B] font-normal mb-5">
                HIGH CLASS vs BLACK Comparison
              </h2>
              <table className="w-full text-left text-xs sm:text-sm font-sans border-collapse">
                <thead>
                  <tr className="border-b border-[#E5E2D9] text-[#08090B]">
                    <th className="py-3 pr-4 font-semibold">Attribute</th>
                    <th className="py-3 px-4 font-semibold">HIGH CLASS</th>
                    <th className="py-3 pl-4 font-semibold">BLACK</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E2D9] text-[#52545B]">
                  {article.comparisonRows.map((row) => (
                    <tr key={row.label}>
                      <td className="py-3 pr-4 font-medium text-[#08090B]">{row.label}</td>
                      <td className="py-3 px-4">{row.optionA}</td>
                      <td className="py-3 pl-4">{row.optionB}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          )}
        </div>

        {/* FAQs */}
        <section className="bg-white rounded-3xl border border-[#E5E2D9] p-6 sm:p-8 shadow-xs mb-10">
          <h2 className="font-serif text-2xl sm:text-3xl text-[#08090B] font-normal mb-5">
            Frequently Asked Questions
          </h2>
          <div className="space-y-5">
            {article.faqs.map((faq) => (
              <div key={faq.question} className="border-t border-[#E5E2D9] pt-4 first:border-t-0 first:pt-0">
                <h3 className="font-serif text-lg text-[#08090B] font-medium mb-1.5">
                  {faq.question}
                </h3>
                <p className="font-sans text-xs sm:text-sm text-[#52545B] leading-relaxed">
                  {faq.answer}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Internal Product CTAs */}
        <div className="rounded-3xl bg-[#08090B] text-white p-7 sm:p-9 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div>
            <span className="text-[10px] font-mono uppercase tracking-[0.24em] text-white/75 block mb-1">
              EXPLORE THE COLLECTION
            </span>
            <h2 className="font-serif text-2xl text-white">Continue Exploring {BRAND_NAME}</h2>
          </div>
          <div className="flex flex-wrap gap-2.5">
            {article.relatedLinks.map((lnk) => (
              <Link
                key={lnk.href}
                href={lnk.href}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-white text-[#08090B] text-xs font-mono font-semibold hover:bg-[#FAF8F3]/90 transition-colors"
              >
                <span>{lnk.label}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            ))}
          </div>
        </div>

        <div className="mt-8">
          <Link
            href="/journal"
            className="inline-flex items-center gap-2 text-xs font-sans font-semibold text-[#08090B] hover:underline"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to All Fragrance Guides</span>
          </Link>
        </div>
      </Container>
    </article>
  );
}

