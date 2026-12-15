import { useNavigate } from 'react-router-dom';

const features = [
  {
    title: 'Carbon Calculator',
    description: 'Track emissions across transport, energy, food, and lifestyle.',
    route: '/calculator'
  },
  {
    title: 'AI Sustainability Coach',
    description: 'Personalized AI recommendations to reduce your footprint.',
    route: '/ai-coach'
  },
  {
    title: 'Reduction Simulator',
    description: 'Test eco-friendly scenarios and compare carbon savings.',
    route: '/simulator'
  },
  {
    title: 'Eco Challenges',
    description: 'Build sustainable habits through daily green challenges.',
    route: '/challenges'
  },
  {
    title: 'Progress Tracking',
    description: 'Monitor monthly emission trends and reduction milestones.',
    route: '/dashboard'
  },
  {
    title: 'Sustainability Score',
    description: 'View your overall environmental impact rating.',
    route: '/sustainability-score'
  }
];

export function Landing() {
  const navigate = useNavigate();

  return (
    <div className="relative w-full min-h-full lg:h-full lg:overflow-hidden font-sans flex flex-col justify-between text-[#F4F7F5]">
      <div className="relative z-10 mx-auto max-w-6xl w-full flex-1 px-6 sm:px-10 py-8 lg:py-10 flex flex-col justify-between gap-6">
        {/* Clean Minimal Hero */}
        <section className="max-w-2xl pt-2 lg:pt-6">
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white leading-[1.1] mb-3 drop-shadow-[0_2px_10px_rgba(0,0,0,0.65)]">
            Understand Your <span className="text-[#34D399]">Carbon Footprint</span>
          </h1>

          <p className="text-sm sm:text-base text-[#F1F5F9] font-medium mb-6 max-w-xl leading-relaxed drop-shadow-[0_1px_8px_rgba(0,0,0,0.7)]">
            Track, analyze, and reduce your carbon emissions with personalized AI insights.
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => navigate('/calculator')}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#087A45] px-6 py-2.5 text-sm font-semibold text-white shadow-md transition-colors hover:bg-[#079653] cursor-pointer"
            >
              Calculate Footprint
            </button>
            <button
              onClick={() => navigate('/ai-coach')}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-white/25 bg-[rgba(10,16,13,0.78)] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[rgba(16,26,21,0.92)] hover:border-[#34D399]/60 cursor-pointer"
            >
              Talk to AI Coach
            </button>
          </div>
        </section>

        {/* Clean Feature Grid */}
        <section className="w-full pb-2">
          <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => (
              <div
                key={feature.title}
                onClick={() => navigate(feature.route)}
                className="group cursor-pointer rounded-xl border border-white/20 bg-[rgba(10,16,13,0.82)] p-4 transition-all duration-200 hover:bg-[rgba(16,26,21,0.92)] hover:border-[#34D399]/55 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <h3 className="text-sm font-semibold text-white mb-1 truncate">
                    {feature.title}
                  </h3>
                  <p className="text-xs leading-snug text-[#D7E3DC] line-clamp-2">
                    {feature.description}
                  </p>
                </div>
                <span className="shrink-0 text-[#34D399] text-sm font-semibold transition-transform group-hover:translate-x-0.5">
                  →
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
