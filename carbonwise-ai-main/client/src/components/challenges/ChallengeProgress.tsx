import type { Challenge } from '../../types';

interface ChallengeProgressProps {
  challenges: Challenge[];
}

export function ChallengeProgress({ challenges }: ChallengeProgressProps) {
  const completed = challenges.filter((c) => c.completed).length;
  const totalPoints = challenges
    .filter((c) => c.completed)
    .reduce((sum, c) => sum + c.points, 0);
  const totalAvailable = challenges.reduce((sum, c) => sum + c.points, 0);
  const percentage = totalAvailable > 0 ? Math.round((totalPoints / totalAvailable) * 100) : 0;

  return (
    <div className="rounded-xl border border-[#D8E8DF] bg-white p-6 shadow-[0_2px_12px_rgba(18,71,52,0.04)]">
      <h3 className="mb-4 text-lg font-semibold text-[#124734]">
        Overall Progress
      </h3>
      <div className="mb-4 grid grid-cols-3 gap-4">
        <div className="text-center">
          <p className="text-2xl font-bold text-[#087A45]">
            {completed}/{challenges.length}
          </p>
          <p className="text-xs text-[#52645A]">Completed</p>
        </div>
        <div className="text-center">
          <p className="text-2xl font-bold text-[#079653]">{totalPoints}</p>
          <p className="text-xs text-[#52645A]">Points Earned</p>
        </div>
        <div className="text-center">
          <p className="text-2xl font-bold text-[#124734]">{percentage}%</p>
          <p className="text-xs text-[#52645A]">Overall</p>
        </div>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-[#E6F2EC]">
        <div
          className="h-full rounded-full bg-[#087A45] transition-all duration-500"
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}
