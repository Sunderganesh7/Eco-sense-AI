import React from 'react';
import type { CarbonInput, CarbonData } from '../../types';
import { formatEmissions } from '../../utils/format';

interface CarbonInsightCardProps {
  carbonData: CarbonInput;
  carbonResult: CarbonData['result'];
}

export const CarbonInsightCard: React.FC<CarbonInsightCardProps> = ({ carbonResult }) => {
  const total = carbonResult.total;
  const breakdown = [
    { label: 'Energy', value: carbonResult.energy },
    { label: 'Transportation', value: carbonResult.transportation },
    { label: 'Food', value: carbonResult.food },
    { label: 'Lifestyle', value: carbonResult.lifestyle },
  ].sort((a, b) => b.value - a.value);

  const highest = breakdown[0];

  return (
    <div className="bg-white rounded-2xl border border-[#D8E8DF] shadow-[0_2px_12px_rgba(18,71,52,0.04)] p-5">
      <h4 className="text-[11px] font-bold text-[#52645A] uppercase tracking-wider mb-4">Your Carbon Snapshot</h4>

      <div className="mb-5 pb-5 border-b border-[#E6F2EC]">
        <div className="text-3xl font-extrabold text-[#124734] mb-1">
          {formatEmissions(total)}
        </div>
        <p className="text-[13px] font-medium text-[#52645A]">CO₂e / month</p>
      </div>

      <div className="mb-4">
        <p className="text-[12px] font-semibold text-[#52645A] mb-1">Highest impact:</p>
        <p className="text-sm font-bold text-[#087A45]">
          {highest.label} — {total > 0 ? ((highest.value / total) * 100).toFixed(0) : 0}%
        </p>
      </div>

      <div className="space-y-2.5">
        {breakdown.map((item) => {
          const pct = total > 0 ? (item.value / total) * 100 : 0;
          return (
            <div key={item.label} className="flex items-center justify-between">
              <span className="text-[13px] text-[#52645A]">{item.label}</span>
              <span className="text-[13px] font-medium text-[#124734]">{pct.toFixed(0)}%</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
