import React from "react";
import {
  Flame,
  Snowflake,
  TrendingUp,
  TrendingDown,
  Minus,
} from "lucide-react";

interface StreakAnalysisProps {
  stats: {
    currentWinStreak: number;
    currentLossStreak: number;
    maxWinStreak: number;
    maxLossStreak: number;
    performanceInWinStreak: number;
    performanceInLossStreak: number;
  };
}

export const StreakAnalysis: React.FC<StreakAnalysisProps> = ({ stats }) => {
  const isOnWinStreak = stats.currentWinStreak >= 2;
  const isOnLossStreak = stats.currentLossStreak >= 2;

  const getStreakLabel = (streak: number, isWin: boolean) => {
    if (streak >= 5) return isWin ? "On Fire!" : "Cold Streak";
    if (streak >= 3) return isWin ? "Hot" : "Struggling";
    if (streak >= 2) return isWin ? "Warming Up" : "Cooling Down";
    return "Neutral";
  };

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-lg p-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-white">Streak Analysis</h3>
        {isOnWinStreak && (
          <div className="flex items-center gap-1 text-green-400 text-xs">
            <Flame size={12} />
            <span>{stats.currentWinStreak} Win Streak</span>
          </div>
        )}
        {isOnLossStreak && (
          <div className="flex items-center gap-1 text-blue-400 text-xs">
            <Snowflake size={12} />
            <span>{stats.currentLossStreak} Loss Streak</span>
          </div>
        )}
      </div>

      {/* Current Status */}
      <div
        className={`text-center py-3 rounded-lg mb-4 ${
          isOnWinStreak
            ? "bg-green-900/30"
            : isOnLossStreak
            ? "bg-red-900/30"
            : "bg-gray-800/50"
        }`}
      >
        <div className="text-2xl mb-1 flex justify-center">
          {isOnWinStreak ? (
            <Flame size={32} className="text-orange-400" />
          ) : isOnLossStreak ? (
            <Snowflake size={32} className="text-blue-400" />
          ) : (
            <Minus size={32} className="text-gray-500" />
          )}
        </div>
        <div className="text-sm text-gray-400">
          {isOnWinStreak
            ? getStreakLabel(stats.currentWinStreak, true)
            : isOnLossStreak
            ? getStreakLabel(stats.currentLossStreak, false)
            : "No Active Streak"}
        </div>
      </div>

      {/* Max Streaks */}
      <div className="grid grid-cols-2 gap-3 mb-4">
        <div className="text-center">
          <div className="flex items-center justify-center gap-1 text-green-400 mb-1">
            <TrendingUp size={12} />
            <span className="text-xs">Best Win</span>
          </div>
          <div className="text-xl font-bold text-white">
            {stats.maxWinStreak}
          </div>
          <div className="text-[10px] text-gray-500">games</div>
        </div>
        <div className="text-center">
          <div className="flex items-center justify-center gap-1 text-red-400 mb-1">
            <TrendingDown size={12} />
            <span className="text-xs">Worst Loss</span>
          </div>
          <div className="text-xl font-bold text-white">
            {stats.maxLossStreak}
          </div>
          <div className="text-[10px] text-gray-500">games</div>
        </div>
      </div>

      {/* Performance in Streaks */}
      <div className="border-t border-gray-800 pt-3">
        <div className="text-xs text-gray-500 mb-2">Rating During Streaks</div>
        <div className="flex justify-between text-sm">
          <div className="flex items-center gap-2">
            <Flame size={12} className="text-green-400" />
            <span className="text-gray-400">Win streak:</span>
            <span className="text-green-400">
              {stats.performanceInWinStreak.toFixed(2)}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Snowflake size={12} className="text-blue-400" />
            <span className="text-gray-400">Loss:</span>
            <span className="text-red-400">
              {stats.performanceInLossStreak.toFixed(2)}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
