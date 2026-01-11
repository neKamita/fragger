import React from "react";
import { Shield, Target } from "lucide-react";

interface SideStatsCardProps {
  tSide: {
    roundsPlayed: number;
    roundsWon: number;
    winRate: number;
    rating: number;
    entrySuccessRate: number;
    bombPlantParticipation: number;
  };
  ctSide: {
    roundsPlayed: number;
    roundsWon: number;
    winRate: number;
    rating: number;
    retakeSuccessRate: number;
    anchorEffectiveness: number;
  };
  preferredSide: "T" | "CT" | "Balanced";
}

export const SideStatsCard: React.FC<SideStatsCardProps> = ({
  tSide,
  ctSide,
  preferredSide,
}) => {
  const getRatingColor = (r: number) => {
    if (r >= 1.15) return "text-green-400";
    if (r >= 0.95) return "text-yellow-400";
    return "text-red-400";
  };

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-lg p-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-white">Side Performance</h3>
        <span
          className={`text-xs px-2 py-0.5 rounded ${
            preferredSide === "T"
              ? "bg-orange-900/50 text-orange-300"
              : preferredSide === "CT"
              ? "bg-blue-900/50 text-blue-300"
              : "bg-gray-700 text-gray-300"
          }`}
        >
          {preferredSide === "Balanced" ? "Balanced" : `${preferredSide} Main`}
        </span>
      </div>

      {/* T-Side / CT-Side Comparison */}
      <div className="grid grid-cols-2 gap-4">
        {/* T-Side */}
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-orange-400">
            <Target size={16} />
            <span className="font-medium">T-Side</span>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-400">Win Rate</span>
              <span className="text-white">{tSide.winRate.toFixed(0)}%</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-400">Rating</span>
              <span className={getRatingColor(tSide.rating)}>
                {tSide.rating.toFixed(2)}
              </span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-400">Entry%</span>
              <span className="text-white">
                {tSide.entrySuccessRate.toFixed(0)}%
              </span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-400">Plants</span>
              <span className="text-white">
                {tSide.bombPlantParticipation.toFixed(0)}%
              </span>
            </div>
          </div>

          <div className="text-xs text-gray-500">
            {tSide.roundsWon}/{tSide.roundsPlayed} rounds
          </div>
        </div>

        {/* CT-Side */}
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-blue-400">
            <Shield size={16} />
            <span className="font-medium">CT-Side</span>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-400">Win Rate</span>
              <span className="text-white">{ctSide.winRate.toFixed(0)}%</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-400">Rating</span>
              <span className={getRatingColor(ctSide.rating)}>
                {ctSide.rating.toFixed(2)}
              </span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-400">Retake%</span>
              <span className="text-white">
                {ctSide.retakeSuccessRate.toFixed(0)}%
              </span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-400">Anchor</span>
              <span className="text-white">
                {ctSide.anchorEffectiveness.toFixed(0)}%
              </span>
            </div>
          </div>

          <div className="text-xs text-gray-500">
            {ctSide.roundsWon}/{ctSide.roundsPlayed} rounds
          </div>
        </div>
      </div>
    </div>
  );
};
