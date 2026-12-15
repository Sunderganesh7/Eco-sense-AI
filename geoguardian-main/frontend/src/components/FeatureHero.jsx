// frontend/src/components/FeatureHero.jsx
import React from "react";

/**
 * Clean translucent feature header used across GeoGuardian pages
 * over the unified global theme video background.
 */
const FeatureHero = ({
  icon: Icon,
  title,
  description,
  badge = "GeoGuardian",
}) => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-5">
      <section className="relative w-full rounded-2xl overflow-hidden bg-[rgba(17,28,46,0.35)] border border-[rgba(148,163,184,0.12)] flex items-center">
        <div className="w-full px-6 sm:px-8 py-6 md:py-7">
          <div className="max-w-2xl space-y-2.5">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-[#162338] text-[#00B894] rounded-full text-xs font-semibold uppercase tracking-wider border border-[#26364D]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#00B894] flex-shrink-0" />
              {badge}
            </div>

            <h1 className="text-2xl sm:text-3xl font-bold text-[#F1F5F9] tracking-tight flex items-center gap-3">
              {Icon && (
                <span className="inline-flex items-center justify-center p-2 rounded-xl bg-[#162338] border border-[#26364D]">
                  <Icon className="w-5 h-5 text-[#00B894] flex-shrink-0" />
                </span>
              )}
              <span>{title}</span>
            </h1>

            <p className="text-sm sm:text-[15px] text-[#A0AEC0] leading-relaxed max-w-xl">
              {description}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};

export default FeatureHero;
