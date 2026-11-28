import { type ReactNode } from 'react';

interface BadgeProps {
  children: ReactNode;
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'info';
  className?: string;
}

export function Badge({
  children,
  variant = 'default',
  className = '',
}: BadgeProps) {
  const variantClasses = {
    default: 'bg-[#E8F6EE] text-[#124734] border border-[#C6E7D4]',
    success: 'bg-[#E8F6EE] text-[#124734] border border-[#C6E7D4]',
    warning: 'bg-[#E8F6EE] text-[#124734] border border-[#C6E7D4]',
    danger: 'bg-[#E8F6EE] text-[#124734] border border-[#C6E7D4]',
    info: 'bg-[#E8F6EE] text-[#124734] border border-[#C6E7D4]',
  };

  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${variantClasses[variant]} ${className}`}
    >
      {children}
    </span>
  );
}
