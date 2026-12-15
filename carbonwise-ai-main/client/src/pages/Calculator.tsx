import { useState, useCallback, useMemo } from 'react';
import type { CarbonInput, CarbonResult } from '../types';
import { TransportForm } from '../components/calculator/TransportForm';
import { EnergyForm } from '../components/calculator/EnergyForm';
import { FoodForm } from '../components/calculator/FoodForm';
import { LifestyleForm } from '../components/calculator/LifestyleForm';
import { CalculatorResults } from '../components/calculator/Results';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { PageLayout } from '../components/layout/PageLayout';
import { FeatureHero } from '../components/ui/FeatureHero';
import { calculateCarbonFootprint } from '../utils/calculations';
import { useCarbonData } from '../hooks/useCarbonData';

type RawCarbonInput = {
  [K in keyof CarbonInput]: Record<keyof CarbonInput[K], string>;
};

const initialInput: CarbonInput = {
  transportation: { carDistance: 0, bikeDistance: 0, busDistance: 0, trainDistance: 0 },
  energy: { electricityUsage: 0, acUsage: 0 },
  food: { vegetarianMeals: 0, nonVegetarianMeals: 0 },
  lifestyle: { onlineShoppingFrequency: 0, wasteGeneration: 0 },
};

const initialRawInput: RawCarbonInput = {
  transportation: { carDistance: '', bikeDistance: '', busDistance: '', trainDistance: '' },
  energy: { electricityUsage: '', acUsage: '' },
  food: { vegetarianMeals: '', nonVegetarianMeals: '' },
  lifestyle: { onlineShoppingFrequency: '', wasteGeneration: '' },
};

type FormStep = 'transport' | 'energy' | 'food' | 'lifestyle' | 'results';

export function Calculator() {
  const [input, setInput] = useState<CarbonInput>(initialInput);
  const [rawInput, setRawInput] = useState<RawCarbonInput>(initialRawInput);
  const [step, setStep] = useState<FormStep>('transport');
  const [showResults, setShowResults] = useState(false);
  const { addEntry } = useCarbonData();

  const result = useMemo((): CarbonResult => calculateCarbonFootprint(input), [input]);

  const updateField = useCallback(
    <K extends keyof CarbonInput>(
      category: K,
      field: keyof CarbonInput[K],
      rawValue: string,
    ) => {
      setRawInput((prev) => ({
        ...prev,
        [category]: { ...prev[category], [field]: rawValue },
      }));
      const numericValue = rawValue.trim() === '' ? 0 : Number(rawValue);
      setInput((prev) => ({
        ...prev,
        [category]: {
          ...prev[category],
          [field]: Number.isFinite(numericValue) ? numericValue : 0,
        },
      }));
    },
    [],
  );

  const handleCalculate = () => {
    addEntry(input);
    setShowResults(true);
    setStep('results');
  };

  const steps: { key: FormStep; label: string }[] = [
    { key: 'transport', label: 'Transportation' },
    { key: 'energy', label: 'Energy' },
    { key: 'food', label: 'Food' },
    { key: 'lifestyle', label: 'Lifestyle' },
  ];

  const currentStepIndex = steps.findIndex((s) => s.key === step);

  return (
    <PageLayout>
      <FeatureHero
        label="Measure Impact"
        title="Understand Your Carbon Footprint"
        description="Analyze your daily habits across transportation, energy, and food to discover your true environmental impact."
        imageUrl="/carbon_footprint_hero.jpg"
        layout="split"
      />

      {!showResults && (
        <div className="grid lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8">
            <div className="mb-6 flex flex-col gap-1.5 rounded-2xl bg-[rgba(14,19,17,0.64)] backdrop-blur-sm border border-[rgba(255,255,255,0.14)] px-6 py-4">
              <div className="text-xs font-semibold uppercase tracking-wider text-[#98A69E]">
                Step {currentStepIndex + 1} of {steps.length}
              </div>
              <div className="flex items-center gap-4">
                <h2 className="text-xl font-bold text-[#F4F7F5]">{steps[currentStepIndex].label}</h2>
                <div className="flex items-center gap-1.5 pt-1">
                  {steps.map((s, idx) => (
                    <div
                      key={s.key}
                      className={`h-1.5 rounded-full transition-all ${idx === currentStepIndex ? 'w-10 bg-[#10B981]' :
                        idx < currentStepIndex ? 'w-4 bg-[#34D399]' : 'w-4 bg-[rgba(255,255,255,0.18)]'
                        }`}
                    />
                  ))}
                </div>
              </div>
            </div>

            <Card className="border-[#D8E8DF] shadow-[0_2px_12px_rgba(18,71,52,0.04)]">
              {step === 'transport' && (
                <TransportForm
                  data={rawInput.transportation}
                  onChange={(field, value) =>
                    updateField('transportation', field, value)
                  }
                />
              )}
              {step === 'energy' && (
                <EnergyForm
                  data={rawInput.energy}
                  onChange={(field, value) =>
                    updateField('energy', field, value)
                  }
                />
              )}
              {step === 'food' && (
                <FoodForm
                  data={rawInput.food}
                  onChange={(field, value) =>
                    updateField('food', field, value)
                  }
                />
              )}
              {step === 'lifestyle' && (
                <LifestyleForm
                  data={rawInput.lifestyle}
                  onChange={(field, value) =>
                    updateField('lifestyle', field, value)
                  }
                />
              )}

              <div className="mt-8 flex items-center justify-between border-t border-[#E6F2EC] pt-6">
                <Button
                  variant="ghost"
                  onClick={() => {
                    const idx = currentStepIndex - 1;
                    if (idx >= 0) setStep(steps[idx].key);
                  }}
                  disabled={currentStepIndex === 0}
                >
                  Previous
                </Button>

                {currentStepIndex < steps.length - 1 ? (
                  <Button
                    onClick={() => setStep(steps[currentStepIndex + 1].key)}
                    className="bg-[#087A45] hover:bg-[#079653]"
                  >
                    Next Step
                  </Button>
                ) : (
                  <Button onClick={handleCalculate} className="bg-[#087A45] hover:bg-[#079653]">
                    Calculate Footprint
                  </Button>
                )}
              </div>
            </Card>
          </div>

          <div className="lg:col-span-4 sticky top-6">
            <Card className="bg-white border-[#D8E8DF] shadow-[0_2px_12px_rgba(18,71,52,0.04)]">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-full bg-[#E8F6EE] flex items-center justify-center text-[#087A45]">
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd"></path></svg>
                </div>
                <h3 className="text-lg font-bold text-[#124734]">Why calculate?</h3>
              </div>
              <p className="text-sm text-[#52645A] mb-4 leading-relaxed">
                Measuring your carbon footprint is the first step towards a sustainable lifestyle. By understanding where your emissions come from, you can make targeted, effective choices to reduce them.
              </p>
              <ul className="space-y-3">
                <li className="flex items-start gap-2 text-sm text-[#52645A]">
                  <svg className="w-5 h-5 text-[#079653] shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>
                  Identify your biggest emission sources
                </li>
                <li className="flex items-start gap-2 text-sm text-[#52645A]">
                  <svg className="w-5 h-5 text-[#079653] shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>
                  Get personalized reduction tips
                </li>
                <li className="flex items-start gap-2 text-sm text-[#52645A]">
                  <svg className="w-5 h-5 text-[#079653] shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>
                  Track progress over time
                </li>
              </ul>
            </Card>
          </div>
        </div>
      )}

      {showResults && (
        <div className="space-y-6">
          <CalculatorResults result={result} />

          <div className="flex flex-col gap-4 sm:flex-row">
            <a
              href="/dashboard"
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#087A45] px-4 py-2 text-sm font-medium text-white shadow-sm transition-all duration-200 hover:bg-[#079653] focus:outline-none focus:ring-2 focus:ring-[#087A45] focus:ring-offset-2"
            >
              View Dashboard
            </a>
            <a
              href="/ai-coach"
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg border border-[#087A45] bg-white px-4 py-2 text-sm font-medium text-[#087A45] transition-all duration-200 hover:bg-[#EDF8F1] focus:outline-none focus:ring-2 focus:ring-[#087A45] focus:ring-offset-2"
            >
              Get AI Recommendations
            </a>
            <Button
              variant="ghost"
              onClick={() => {
                setShowResults(false);
                setStep('transport');
                setInput(initialInput);
                setRawInput(initialRawInput);
              }}
            >
              Calculate Again
            </Button>
          </div>
        </div>
      )}
    </PageLayout>
  );
}
