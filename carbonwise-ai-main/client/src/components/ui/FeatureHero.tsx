import { ReactNode } from 'react';

interface FeatureHeroProps {
  title: string;
  description: string;
  label?: string;
  imageUrl: string;
  layout?: 'split' | 'overlay';
  actions?: ReactNode;
}

export function FeatureHero({
  title,
  description,
  label,
  imageUrl,
  layout = 'split',
  actions,
}: FeatureHeroProps) {
  if (layout === 'overlay') {
    return (
      <div className="relative w-full h-[300px] sm:h-[320px] rounded-2xl overflow-hidden mb-8 shadow-[0_2px_12px_rgba(18,71,52,0.06)] border border-[#D8E8DF] group bg-white">
        <div
          className="absolute inset-0 opacity-100 bg-cover bg-center transition-transform duration-700 group-hover:scale-105"
          style={{ backgroundImage: `url('${imageUrl}')`, opacity: 1 }}
        />
        <div className="absolute inset-0 md:hidden bg-gradient-to-b from-[#F8FCF9]/85 via-[#F8FCF9]/60 to-transparent" />
        <div
          className="hidden md:block absolute inset-0"
          style={{
            background:
              'linear-gradient(90deg, rgba(248, 252, 249, 0.90) 0%, rgba(248, 252, 249, 0.72) 38%, rgba(248, 252, 249, 0.18) 56%, rgba(248, 252, 249, 0) 70%)',
          }}
        />

        <div className="relative h-full flex flex-col justify-center px-8 sm:px-12 w-full md:w-2/3 lg:w-1/2">
          {label && (
            <div className="text-[#087A45] font-bold text-xs uppercase tracking-[0.15em] mb-3 flex items-center gap-2">
              <span className="w-4 h-0.5 bg-[#079653] rounded-full" />
              {label}
            </div>
          )}
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#124734] tracking-tight mb-4 leading-tight">
            {title}
          </h1>
          <p className="text-[#52645A] text-sm sm:text-base font-normal mb-6 leading-relaxed max-w-md">
            {description}
          </p>
          {actions && (
            <div className="flex flex-wrap items-center gap-3">
              {actions}
            </div>
          )}
        </div>
      </div>
    );
  }

  // Split Layout
  return (
    <div className="bg-white rounded-2xl overflow-hidden mb-8 shadow-[0_2px_12px_rgba(18,71,52,0.05)] border border-[#D8E8DF] flex flex-col md:flex-row transition-all duration-300 hover:shadow-[0_6px_20px_rgba(18,71,52,0.08)]">
      <div className="flex-1 p-8 sm:p-12 lg:p-14 flex flex-col justify-center bg-white z-10 relative">
        {label && (
          <div className="text-[#087A45] font-bold text-[11px] uppercase tracking-widest mb-4 flex items-center gap-2">
            <span className="w-5 h-[3px] bg-[#079653] rounded-full" />
            {label}
          </div>
        )}
        <h1 className="text-3xl sm:text-4xl font-extrabold text-[#124734] tracking-tight mb-5 leading-tight">
          {title}
        </h1>
        <p className="text-[#52645A] text-[15px] sm:text-base font-normal leading-relaxed max-w-lg">
          {description}
        </p>
        {actions && (
          <div className="flex flex-wrap items-center gap-3 mt-8">
            {actions}
          </div>
        )}
      </div>
      <div className="md:w-[45%] lg:w-[50%] h-[280px] md:h-auto relative overflow-hidden bg-[#EDF8F1] flex-shrink-0">
        <div
          className="absolute inset-0 opacity-100 bg-cover bg-center bg-no-repeat transition-transform duration-700 hover:scale-105"
          style={{ backgroundImage: `url('${imageUrl}')`, opacity: 1 }}
        />
      </div>
    </div>
  );
}
