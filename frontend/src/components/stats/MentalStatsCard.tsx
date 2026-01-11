import React from "react";
import { Brain, TrendingUp, TrendingDown, Heart, Zap } from "lucide-react";

interface MentalStatsCardProps {
  stats: {
    consistencyScore: number;
    ratingStdDev: number;
    tiltIndicator: number;
    comebackRating: number;
    comebackWinRate: number;
    pressureRating: number;
    momentumScore: number;
  };
}

export const MentalStatsCard: React.FC<MentalStatsCardProps> = ({ stats }) => {
  const getConsistencyColor = (score: number) => {
    if (score >= 75) return "text-green-400";
    if (score >= 50) return "text-yellow-400";
    return "text-red-400";
  };

  const getConsistencyLabel = (score: number) => {
    if (score >= 80) return "Rock Solid";
    if (score >= 60) return "Reliable";
    if (score >= 40) return "Variable";
    return "Inconsistent";
  };

  const getTiltLabel = (indicator: number) => {
    if (indicator >= 0.3) return { text: "Resilient", color: "text-green-400" };
    if (indicator >= 0) return { text: "Stable", color: "text-yellow-400" };
    if (indicator >= -0.3)
      return { text: "Sensitive", color: "text-orange-400" };
    return { text: "Tilts Easy", color: "text-red-400" };
  };

  const tilt = getTiltLabel(stats.tiltIndicator);

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-lg p-4">
      {/* Header */}
      <div className="flex items-center gap-2 mb-4">
        <Brain size={18} className="text-purple-400" />
        <h3 className="font-semibold text-white">Mental Game</h3>
      </div>

      {/* Consistency Gauge */}
      <div className="mb-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-gray-400">Consistency</span>
          <span
            className={`text-sm ${getConsistencyColor(stats.consistencyScore)}`}
          >
            {getConsistencyLabel(stats.consistencyScore)}
          </span>
        </div>
        <div className="relative h-3 bg-gray-800 rounded-full">
          <div
            className="absolute h-full bg-gradient-to-r from-red-500 via-yellow-500 to-green-500 rounded-full"
            style={{ width: `${stats.consistencyScore}%` }}
          />
        </div>
        <div className="flex justify-between text-[10px] text-gray-600 mt-1">
          <span>±{stats.ratingStdDev.toFixed(2)} std dev</span>
          <span>{stats.consistencyScore.toFixed(0)}/100</span>
        </div>
      </div>

      {/* Tilt Indicator */}
      <div className="bg-gray-800/50 rounded-lg p-3 mb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Heart size={14} className="text-red-400" />
            <span className="text-sm text-gray-400">Mental Resilience</span>
          </div>
          <span className={`text-sm font-medium ${tilt.color}`}>
            {tilt.text}
          </span>
        </div>
        <div className="mt-2 relative h-2 bg-gray-700 rounded-full">
          <div
            className="absolute h-full bg-current rounded-full transition-all"
            style={{
              width: `${(stats.tiltIndicator + 1) * 50}%`,
              color: tilt.color.replace("text-", ""),
            }}
          />
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-3 gap-2 text-center">
        {/* Comeback */}
        <div className="bg-gray-800/30 rounded p-2">
          <TrendingUp size={14} className="mx-auto text-blue-400 mb-1" />
          <div className="text-sm font-medium text-white">
            {stats.comebackRating.toFixed(2)}
          </div>
          <div className="text-[10px] text-gray-500">Comeback</div>
        </div>

        {/* Pressure */}
        <div className="bg-gray-800/30 rounded p-2">
          <Zap size={14} className="mx-auto text-orange-400 mb-1" />
          <div className="text-sm font-medium text-white">
            {stats.pressureRating.toFixed(2)}
          </div>
          <div className="text-[10px] text-gray-500">Pressure</div>
        </div>

        {/* Momentum */}
        <div className="bg-gray-800/30 rounded p-2">
          <TrendingDown size={14} className="mx-auto text-purple-400 mb-1" />
          <div className="text-sm font-medium text-white">
            {stats.momentumScore.toFixed(0)}
          </div>
          <div className="text-[10px] text-gray-500">Momentum</div>
        </div>
      </div>
    </div>
  );
};
