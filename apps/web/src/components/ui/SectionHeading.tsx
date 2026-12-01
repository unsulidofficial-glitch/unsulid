import React from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface SectionHeadingProps {
  eyebrow?: string;
  title: string;
  highlightWord?: string;
  description?: string;
  align?: 'left' | 'center';
  tone?: 'light' | 'dark';
  actionHref?: string;
  actionLabel?: string;
  className?: string;
}

export const SectionHeading: React.FC<SectionHeadingProps> = ({
  eyebrow,
  title,
  highlightWord,
  description,
  align = 'center',
  tone = 'light',
  actionHref,
  actionLabel,
  className,
}) => {
  const isDark = tone === 'dark';

  // If highlightWord is provided, render it with serif italic accent
  const renderTitle = () => {
    if (!highlightWord) {
      return title;
    }

    const parts = title.split(new RegExp(`(${highlightWord})`, 'gi'));
    return parts.map((part, index) =>
      part.toLowerCase() === highlightWord.toLowerCase() ? (
        <span key={index} className="font-serif italic font-normal text-neutral-700">
          {part}
        </span>
      ) : (
        part
      )
    );
  };

  return (
    <div
      className={cn(
        'w-full flex flex-col',
        align === 'center' ? 'items-center text-center' : 'items-start text-left',
        className
      )}
    >
      <div className="w-full flex flex-col md:flex-row md:items-end md:justify-between gap-4">
        <div className={cn('flex flex-col', align === 'center' ? 'items-center mx-auto' : 'items-start')}>
          {eyebrow && (
            <span
              className={cn(
                'text-[10px] sm:text-[11px] font-sans uppercase tracking-[0.3em] font-medium mb-3',
                isDark ? 'text-neutral-400' : 'text-neutral-400'
              )}
            >
              {eyebrow}
            </span>
          )}

          <h2
            className={cn(
              'font-serif text-3xl sm:text-4xl lg:text-5xl tracking-tight leading-[1.15]',
              isDark ? 'text-white' : 'text-neutral-950 font-normal'
            )}
          >
            {renderTitle()}
          </h2>

          {description && (
            <p
              className={cn(
                'mt-4 font-sans text-xs sm:text-sm max-w-xl leading-relaxed text-neutral-500',
                align === 'center' ? 'mx-auto' : ''
              )}
            >
              {description}
            </p>
          )}
        </div>

        {actionHref && actionLabel && (
          <Link
            href={actionHref}
            className={cn(
              'group inline-flex items-center gap-1.5 text-xs font-sans uppercase tracking-[0.2em] font-medium transition-colors duration-200 shrink-0 self-start md:self-end',
              isDark
                ? 'text-neutral-300 hover:text-white'
                : 'text-neutral-900 hover:text-neutral-500'
            )}
          >
            <span>{actionLabel}</span>
            <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1" />
          </Link>
        )}
      </div>
    </div>
  );
};

export default SectionHeading;

