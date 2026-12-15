import { memo } from 'react';
import type { LifestyleInput } from '../../types';
import { InputField } from '../ui/InputField';

interface LifestyleFormProps {
  data: Record<keyof LifestyleInput, string>;
  onChange: (field: keyof LifestyleInput, value: string) => void;
}

export const LifestyleForm = memo(function LifestyleForm({ data, onChange }: LifestyleFormProps) {
  return (
    <div className="space-y-4">
      <h3 className="text-base font-semibold text-[#124734]">Lifestyle</h3>
      <p className="text-sm text-[#52645A]">
        Enter your monthly lifestyle habits.
      </p>
      <div className="grid gap-4 sm:grid-cols-2">
        <InputField
          label="Online Shopping"
          type="number"
          min={0}
          max={50}
          placeholder="0"
          value={data.onlineShoppingFrequency}
          onChange={(e) =>
            onChange('onlineShoppingFrequency', e.target.value)
          }
          unit="orders/month"
          helperText="Online orders per month"
        />
        <InputField
          label="Waste Generation"
          type="number"
          min={0}
          max={50}
          placeholder="0"
          value={data.wasteGeneration}
          onChange={(e) => onChange('wasteGeneration', e.target.value)}
          unit="bags/week"
          helperText="Waste bags per week"
        />
      </div>
    </div>
  );
});
