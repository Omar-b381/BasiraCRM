import React from 'react';
import { clsx } from 'clsx';

type BadgeVariant = 'emerald' | 'blue' | 'purple' | 'amber' | 'red' | 'gray';

interface BadgeProps {
  children: React.ReactNode;
  variant?: BadgeVariant;
  className?: string;
}

// Each pair is measured: text on its own tint stays at 4.5:1 or better.
// Measured in the browser: 6.20 / 5.09 / 5.74 / 5.32 / 9.61 / 9.23.
const tones: Record<BadgeVariant, string> = {
  gray: 'bg-[#E9EDF0] text-[#4A5A52] border-[#C7D0D8]',
  emerald: 'bg-[#DDEFE7] text-[#0E7050] border-[#B7DCCB]',
  amber: 'bg-[#FBF3E4] text-[#8A5300] border-[#E7D3A8]',
  red: 'bg-[#F7E3E1] text-[#B02A25] border-[#E4BCB8]',
  blue: 'bg-[#E8EDF7] text-[#1B357F] border-[#C3CFE8]',
  purple: 'bg-[#EDE9FE] text-[#4C1D95] border-[#D6CDF7]',
};

export default function Badge({ children, variant = 'gray', className }: BadgeProps) {
  return (
    <span
      className={clsx(
        'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-bold',
        tones[variant],
        className
      )}
    >
      {children}
    </span>
  );
}
