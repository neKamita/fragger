import React from "react";
import {
  Activity,
  TrendingUp,
  Target,
  Shield,
  Zap,
  BarChart3,
} from "lucide-react";

interface Rating30Props {
  rating: {
    killsRating: number;
    damageRating: number;
    survivalRating: number;
    kastRating: number;
    multiKillRating: number;
    roundSwing: number;
    rating: number;
  };
  previousRating?: number;
}

export const Rating30Card: React.FC<Rating30Props> = ({
  rating,
  previousRating,
}) => {
  const getRatingColor = (r: number) => {
    if (r >= 1.3) return "text-purple-400";
    if (r >= 1.15) return "text-green-400";
    if (r >= 1.0) return "text-lime-400";
    if (r >= 0.85) return "text-yellow-400";
    if (r >= 0.7) return "text-orange-400";
    return "text-red-400";
  };

  const getRatingLabel = (r: number) => {
    if (r >= 1.3) return "Elite";
    if (r >= 1.15) return "Great";
    if (r >= 1.0) return "Good";
    if (r >= 0.85) return "Average";
    if (r >= 0.7) return "Below Avg";
    return "Poor";
  };

  const trend = previousRating ? rating.rating - previousRating : 0;

  const subRatings = [
    {
      icon: Target,
      label: "Kills",
      value: rating.killsRating,
      color: "text-red-400",
      weight: "20%",
    },
    {
      icon: Zap,
      label: "Damage",
      value: rating.damageRating,
      color: "text-orange-400",
      weight: "15%",
    },
    {
      icon: Shield,
      label: "Survival",
      value: rating.survivalRating,
      color: "text-blue-400",
      weight: "10%",
    },
    {
      icon: Activity,
      label: "KAST",
      value: rating.kastRating,
      color: "text-green-400",
      weight: "20%",
    },
    {
      icon: BarChart3,
      label: "Multi-Kills",
      value: rating.multiKillRating,
      color: "text-yellow-400",
      weight: "10%",
    },
    {
      icon: TrendingUp,
      label: "Round Swing",
      value: rating.roundSwing,
      color: "text-purple-400",
      weight: "25%",
      isNew: true,
    },
  ];

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-lg p-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 bg-purple-500 rounded-full animate-pulse" />
          <h3 className="font-semibold text-white">HLTV Rating 3.0</h3>
        </div>
        <span className="text-xs px-2 py-0.5 bg-purple-900/50 text-purple-300 rounded">
          NEW
        </span>
      </div>

      {/* Main Rating */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <div
            className={`text-4xl font-bold ${getRatingColor(rating.rating)}`}
          >
            {rating.rating.toFixed(2)}
          </div>
          <div className="text-sm text-gray-400">
            {getRatingLabel(rating.rating)}
          </div>
        </div>

        {trend !== 0 && (
          <div
            className={`flex items-center gap-1 text-sm ${
              trend > 0 ? "text-green-400" : "text-red-400"
            }`}
          >
            <TrendingUp size={14} className={trend < 0 ? "rotate-180" : ""} />
            <span>
              {trend > 0 ? "+" : ""}
              {trend.toFixed(2)}
            </span>
          </div>
        )}
      </div>

      {/* Sub-Ratings */}
      <div className="space-y-2">
        {subRatings.map((sub) => (
          <div key={sub.label} className="flex items-center gap-3 text-sm">
            <sub.icon size={14} className={sub.color} />
            <span className="flex-1 text-gray-400">{sub.label}</span>
            {sub.isNew && (
              <span className="text-[10px] px-1 bg-purple-900/50 text-purple-300 rounded">
                NEW
              </span>
            )}
            <span className="text-gray-600 text-xs">{sub.weight}</span>
            <span className={`font-medium ${sub.color}`}>
              {sub.value.toFixed(2)}
            </span>
          </div>
        ))}
      </div>

      {/* Round Swing Explanation */}
      <div className="mt-4 pt-3 border-t border-gray-800">
        <div className="flex items-start gap-2 text-xs text-gray-500">
          <TrendingUp size={12} className="mt-0.5 text-purple-400" />
          <p>
            <span className="text-purple-400">Round Swing</span> measures impact
            on win probability. Eco-adjusted for equipment disparity.
          </p>
        </div>
      </div>
    </div>
  );
};
