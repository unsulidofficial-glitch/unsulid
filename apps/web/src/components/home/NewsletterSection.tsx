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
        'w-full py-16 sm:py-24 bg-[#FAF8F3] border-b border-[#08090B]/10 text-[#08090B]',
        className
      )}
    >
      <Container size="narrow">
        <div
          data-reveal="zoom"
          className="bg-[#08090B] text-[#FAF8F3] rounded-3xl border border-[#08090B] hover:border-[#CDF22B]/35 p-8 sm:p-12 shadow-2xl flex flex-col items-center text-center max-w-2xl mx-auto transition-colors duration-500"
        >
          {/* Eyebrow */}
          <span className="inline-flex items-center gap-2 text-[10px] sm:text-[11px] font-mono uppercase tracking-[0.28em] text-[#CDF22B] font-semibold mb-3">
            <span className="w-2 h-2 rounded-full bg-[#CDF22B] animate-unsulid-dot" />
            <span>MAISON PRIVILÈGE</span>
          </span>

          {/* Heading */}
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-[2.65rem] tracking-tight text-[#FAF8F3] font-semibold leading-[1.12] mb-4">
            The Private Circle
            <span className="inline-block w-2 h-2 rounded-full bg-[#CDF22B] ml-1.5" />
          </h2>

          {/* Description */}
          <p className="font-sans text-xs sm:text-sm text-[#FAF8F3]/65 leading-relaxed mb-8 max-w-md">
            Receive updates when The Private Vault editions launch, along with new Eau de Parfum announcements.
          </p>

          {/* Form / Success state */}
          {isSubmitted ? (
            <div className="flex items-center gap-2 p-4 rounded-2xl bg-[#CDF22B] text-[#08090B] text-xs sm:text-sm font-sans font-semibold animate-fadeIn">
              <Check className="w-4 h-4 shrink-0" />
              <span>You have been added to the private UNSULID invitation registry.</span>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="w-full flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 max-w-md mx-auto"
            >
              <div className="relative flex-1">
                <Mail className="w-4 h-4 text-[#08090B]/40 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email address..."
                  aria-label="Email address for newsletter"
                  className="w-full bg-[#FAF8F3] border border-white/15 rounded-full py-3.5 pl-11 pr-4 text-xs font-sans text-[#08090B] placeholder:text-[#08090B]/45 focus:outline-none focus:border-[#CDF22B] transition-colors shadow-none"
                />
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="luxury-sheen-btn shrink-0 px-7 py-3.5 rounded-full bg-[#CDF22B] text-[#08090B] text-xs font-mono uppercase tracking-[0.18em] font-bold hover:bg-[#d8f653] transition-colors disabled:opacity-50 active:scale-95"
              >
                {isLoading ? 'Registering...' : 'Join Circle'}
              </button>
            </form>
          )}

          <p className="text-[10px] text-white/40 font-mono tracking-wide mt-4">
            Strictly discreet. Unsubscribe at any moment.
          </p>
        </div>
      </Container>
    </section>
  );
};

export default NewsletterSection;
