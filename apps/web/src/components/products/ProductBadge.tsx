import React from 'react';
import { cn } from '@/lib/utils';

export interface ProductBadgeProps {
  label: string;
  variant?: 'burgundy' | 'gold' | 'dark' | 'cream' | 'subtle';
  className?: string;
}

export const ProductBadge: React.FC<ProductBadgeProps> = ({
  label,
  variant = 'burgundy',
  className,
}) => {
  const variantStyles = {
    burgundy: 'bg-neutral-950 text-white border-transparent font-medium',
    gold: 'bg-neutral-900 text-neutral-100 border-transparent font-medium',
    dark: 'bg-neutral-950 text-white border-neutral-800 font-medium',
    cream: 'bg-white text-neutral-900 border-neutral-200 font-medium',
    subtle: 'bg-neutral-100 text-neutral-600 border-neutral-200',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center px-2.5 py-1 rounded-full text-[10px] sm:text-xs font-sans font-medium uppercase tracking-wider border shadow-sm select-none',
        variantStyles[variant],
        className
      )}
    >
      {label}
    </span>
  );
};

export default ProductBadge;

