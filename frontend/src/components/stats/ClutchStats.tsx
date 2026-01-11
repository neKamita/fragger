import React from "react";
import { Target, Award } from "lucide-react";

interface ClutchStatsProps {
  clutches: {
    vs1: { attempts: number; wins: number };
    vs2: { attempts: number; wins: number };
    vs3: { attempts: number; wins: number };
    vs4: { attempts: number; wins: number };
    vs5: { attempts: number; wins: number };
  };
}

export const ClutchStats: React.FC<ClutchStatsProps> = ({ clutches }) => {
  const clutchData = [
    { label: "1v1", ...clutches.vs1 },
    { label: "1v2", ...clutches.vs2 },
    { label: "1v3", ...clutches.vs3 },
    { label: "1v4", ...clutches.vs4 },
    { label: "1v5", ...clutches.vs5 },
  ];

  const totalAttempts = clutchData.reduce((sum, c) => sum + c.attempts, 0);
  const totalWins = clutchData.reduce((sum, c) => sum + c.wins, 0);
  const overallWinRate =
    totalAttempts > 0 ? (totalWins / totalAttempts) * 100 : 0;

  const getBarColor = (winRate: number) => {
    if (winRate >= 60) return "bg-green-500";
    if (winRate >= 40) return "bg-yellow-500";
    if (winRate >= 20) return "bg-orange-500";
    return "bg-red-500";
  };

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-lg p-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Target size={18} className="text-purple-400" />
          <h3 className="font-semibold text-white">Clutch Statistics</h3>
        </div>
        <div className="text-sm text-gray-400">
          {totalWins}/{totalAttempts} ({overallWinRate.toFixed(0)}%)
        </div>
      </div>

      {/* Clutch Bars */}
      <div className="space-y-3">
        {clutchData.map((clutch) => {
          const winRate =
            clutch.attempts > 0 ? (clutch.wins / clutch.attempts) * 100 : 0;

          return (
            <div key={clutch.label} className="flex items-center gap-3">
              <div className="w-10 text-sm font-medium text-gray-400">
                {clutch.label}
              </div>
              <div className="flex-1 h-4 bg-gray-800 rounded-full overflow-hidden">
                <div
                  className={`h-full ${getBarColor(winRate)} transition-all`}
                  style={{ width: `${winRate}%` }}
                />
              </div>
              <div className="w-16 text-right text-xs">
                <span className="text-white">{clutch.wins}</span>
                <span className="text-gray-500">/{clutch.attempts}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Highlights */}
      {clutches.vs5.wins > 0 && (
        <div className="mt-4 flex items-center gap-2 text-purple-400">
          <Award size={14} />
          <span className="text-xs">
            {clutches.vs5.wins} ACE clutch{clutches.vs5.wins > 1 ? "es" : ""}!
          </span>
        </div>
      )}
    </div>
  );
};
