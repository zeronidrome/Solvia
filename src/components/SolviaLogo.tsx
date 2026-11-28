import React from 'react';

interface SolviaLogoProps {
  variant?: 'full' | 'light' | 'mark' | 'horizontal';
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

export const SolviaLogo: React.FC<SolviaLogoProps> = ({
  variant = 'horizontal',
  className = '',
  size = 'md',
}) => {
  if (variant === 'full') {
    const heights = { sm: 'h-12', md: 'h-16', lg: 'h-24', xl: 'h-32' };
    return (
      <img
        src="/images/solvia-logo.png"
        alt="Solvia — Green like a gold"
        className={`${heights[size]} w-auto object-contain select-none ${className}`}
      />
    );
  }

  if (variant === 'light') {
    const heights = { sm: 'h-12', md: 'h-16', lg: 'h-24', xl: 'h-32' };
    return (
      <img
        src="/images/solvia-logo-light.png"
        alt="Solvia — Green like a gold"
        className={`${heights[size]} w-auto object-contain select-none ${className}`}
      />
    );
  }

  if (variant === 'mark') {
    const sizes = { sm: 'h-7 w-7', md: 'h-9 w-9', lg: 'h-12 w-12', xl: 'h-16 w-16' };
    return (
      <img
        src="/images/solvia-mark.png"
        alt="Solvia Emblem"
        className={`${sizes[size]} object-contain select-none ${className}`}
      />
    );
  }

  const markSizes = { sm: 'h-7 w-7', md: 'h-9 w-9', lg: 'h-11 w-11', xl: 'h-14 w-14' };
  const textSizes = {
    sm: 'text-lg tracking-[0.14em]',
    md: 'text-xl tracking-[0.16em]',
    lg: 'text-2xl tracking-[0.18em]',
    xl: 'text-3xl tracking-[0.2em]',
  };

  return (
    <div className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <img
        src="/images/solvia-mark.png"
        alt="Solvia"
        className={`${markSizes[size]} object-contain shrink-0`}
      />
      <div className="flex flex-col leading-none">
        <span className={`font-serif-brand font-semibold text-[#064E3B] ${textSizes[size]}`}>
          SOLVIA
        </span>
        <span className="text-[9px] font-medium tracking-[0.22em] uppercase text-[#B38735] mt-0.5">
          Green like a gold
        </span>
      </div>
    </div>
  );
};
