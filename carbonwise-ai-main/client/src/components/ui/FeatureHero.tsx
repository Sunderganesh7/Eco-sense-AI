import { ReactNode } from 'react';

interface FeatureHeroProps {
  title: string;
  description: string;
  label?: string;
  imageUrl?: string;
  layout?: 'split' | 'overlay';
  actions?: ReactNode;
}

export function FeatureHero({
  title,
  description,
  label,
  actions,
}: FeatureHeroProps) {
  return (
    <div className="rounded-2xl overflow-hidden mb-8 bg-[rgba(14,19,17,0.62)] backdrop-blur-sm border border-[rgba(255,255,255,0.14)] px-7 py-7 sm:px-10 sm:py-8">
      <div className="max-w-2xl">
        {label && (
          <div className="text-[#34D399] font-bold text-[11px] uppercase tracking-[0.15em] mb-3 flex items-center gap-2">
            <span className="w-4 h-0.5 bg-[#10B981] rounded-full" />
            {label}
          </div>
        )}
        <h1 className="text-2xl sm:text-3xl font-bold text-[#F4F7F5] tracking-tight mb-3 leading-tight">
          {title}
        </h1>
        <p className="text-[#B8C4BC] text-sm sm:text-[15px] font-normal leading-relaxed max-w-xl">
          {description}
        </p>
        {actions && (
          <div className="flex flex-wrap items-center gap-3 mt-6">
            {actions}
          </div>
        )}
      </div>
    </div>
  );
}
