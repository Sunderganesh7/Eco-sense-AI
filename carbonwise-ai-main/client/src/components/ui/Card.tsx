import { type ReactNode } from 'react';

interface CardProps {
  children: ReactNode;
  className?: string;
  padding?: 'none' | 'sm' | 'md' | 'lg';
}

export function Card({ children, className = '', padding = 'md' }: CardProps) {
  const paddingClasses = {
    none: '',
    sm: 'p-4',
    md: 'p-6',
    lg: 'p-8',
  };

  return (
    <div
      className={`rounded-xl border border-[#D8E8DF] bg-white text-[#124734] shadow-[0_2px_12px_rgba(18,71,52,0.04)] ${paddingClasses[padding]} ${className}`}
    >
      {children}
    </div>
  );
}
