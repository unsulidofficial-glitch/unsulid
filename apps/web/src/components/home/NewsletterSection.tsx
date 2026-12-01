'use client';

import React, { useState } from 'react';
import { Mail, Check } from 'lucide-react';
import Container from '@/components/ui/Container';
import { cn } from '@/lib/utils';

export interface NewsletterSectionProps {
  className?: string;
}

export const NewsletterSection: React.FC<NewsletterSectionProps> = ({ className }) => {
  const [email, setEmail] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !email.includes('@')) return;

    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      setIsSubmitted(true);
      setEmail('');
    }, 400);
  };

  return (
    <section
      id="newsletter"
      aria-label="Private Client Circle"
      className={cn(
        'w-full py-16 sm:py-24 bg-[#FBFBFA] border-b border-[#EAEAEA] text-[#0A0A0A]',
        className
      )}
    >
      <Container size="narrow">
        <div className="flex flex-col items-center text-center max-w-xl mx-auto">
          {/* Eyebrow */}
          <span className="text-[10px] sm:text-[11px] font-sans uppercase tracking-[0.32em] text-neutral-400 font-medium block mb-3">
            MAISON PRIVILÈGE
          </span>

          {/* Heading */}
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-[2.65rem] tracking-tight text-neutral-950 font-normal leading-[1.12] mb-4">
            The Private Circle.
          </h2>

          <div className="w-10 h-[1px] bg-neutral-300 mx-auto mb-4" />

          {/* Description */}
          <p className="font-sans text-xs sm:text-sm text-neutral-500 leading-relaxed mb-8 max-w-md">
            Receive private batch announcements, archival previews, and invitations to our exclusive extrait releases.
          </p>

          {/* Form / Success state */}
          {isSubmitted ? (
            <div className="flex items-center gap-2 p-4 bg-white border border-neutral-200 text-neutral-900 text-xs sm:text-sm font-sans animate-fadeIn">
              <Check className="w-4 h-4 shrink-0 text-black" />
              <span>You have been added to the private UNSULID invitation registry.</span>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="w-full flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 max-w-md mx-auto"
            >
              <div className="relative flex-1">
                <Mail className="w-4 h-4 text-neutral-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email address..."
                  aria-label="Email address for newsletter"
                  className="w-full bg-white border border-neutral-300 py-3.5 pl-11 pr-4 text-xs font-sans text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:border-neutral-900 transition-colors shadow-none"
                />
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="shrink-0 px-7 py-3.5 bg-neutral-950 text-white text-xs font-sans uppercase tracking-[0.2em] font-medium hover:bg-neutral-800 transition-colors disabled:opacity-50"
              >
                {isLoading ? 'Registering...' : 'Join Circle'}
              </button>
            </form>
          )}

          <p className="text-[10px] text-neutral-400 font-sans tracking-wide mt-4">
            Strictly discreet. Unsubscribe at any moment.
          </p>
        </div>
      </Container>
    </section>
  );
};

export default NewsletterSection;
