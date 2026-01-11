import React from "react";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";

interface PlayerStatsCardProps {
  stats: {
    name: string;
    kills: number;
    deaths: number;
    assists: number;
    adr: number;
    kast: number;
    hsPercent: number;
    rating: number;
    rating2: number;
  };
  showTrend?: boolean;
  previousRating?: number;
}

export const PlayerStatsCard: React.FC<PlayerStatsCardProps> = ({
  stats,
  showTrend = false,
  previousRating,
}) => {
  const kda = `${stats.kills}/${stats.deaths}/${stats.assists}`;
  const kdRatio =
    stats.deaths > 0
      ? (stats.kills / stats.deaths).toFixed(2)
      : stats.kills.toFixed(2);

  const getRatingColor = (rating: number) => {
    if (rating >= 1.3) return "text-green-400";
    if (rating >= 1.1) return "text-lime-400";
    if (rating >= 0.9) return "text-yellow-400";
    if (rating >= 0.7) return "text-orange-400";
    return "text-red-400";
  };

  const getRatingBadge = (rating: number) => {
    if (rating >= 1.5) return { text: "Elite", bg: "bg-purple-900/50" };
    if (rating >= 1.3) return { text: "Great", bg: "bg-green-900/50" };
    if (rating >= 1.1) return { text: "Good", bg: "bg-lime-900/50" };
    if (rating >= 0.9) return { text: "Average", bg: "bg-yellow-900/50" };
    if (rating >= 0.7) return { text: "Below", bg: "bg-orange-900/50" };
    return { text: "Poor", bg: "bg-red-900/50" };
  };

  const trend = previousRating ? stats.rating2 - previousRating : 0;
  const badge = getRatingBadge(stats.rating2);

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-lg p-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-white">{stats.name}</h3>
        <div className={`px-2 py-1 rounded text-xs ${badge.bg} text-white`}>
          {badge.text}
        </div>
      </div>

      {/* Rating */}
      <div className="flex items-center gap-3 mb-4">
        <div className={`text-3xl font-bold ${getRatingColor(stats.rating2)}`}>
          {stats.rating2.toFixed(2)}
        </div>
        {showTrend && trend !== 0 && (
          <div
            className={`flex items-center gap-1 text-sm ${
              trend > 0 ? "text-green-400" : "text-red-400"
            }`}
          >
            {trend > 0 ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
            <span>{Math.abs(trend).toFixed(2)}</span>
          </div>
        )}
        {showTrend && trend === 0 && (
          <div className="flex items-center gap-1 text-sm text-gray-500">
            <Minus size={14} />
          </div>
        )}
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-3 gap-3">
        {/* K/D/A */}
        <div className="text-center">
          <div className="text-xs text-gray-500 mb-1">K/D/A</div>
          <div className="text-sm font-medium text-white">{kda}</div>
          <div className="text-xs text-gray-400">({kdRatio})</div>
        </div>

        {/* ADR */}
        <div className="text-center">
          <div className="text-xs text-gray-500 mb-1">ADR</div>
          <div
            className={`text-sm font-medium ${
              stats.adr >= 80
                ? "text-green-400"
                : stats.adr >= 60
                ? "text-yellow-400"
                : "text-red-400"
            }`}
          >
            {stats.adr.toFixed(1)}
          </div>
        </div>

        {/* KAST */}
        <div className="text-center">
          <div className="text-xs text-gray-500 mb-1">KAST</div>
          <div
            className={`text-sm font-medium ${
              stats.kast >= 70
                ? "text-green-400"
                : stats.kast >= 50
                ? "text-yellow-400"
                : "text-red-400"
            }`}
          >
            {stats.kast.toFixed(0)}%
          </div>
        </div>

        {/* HS% */}
        <div className="text-center">
          <div className="text-xs text-gray-500 mb-1">HS%</div>
          <div className="text-sm font-medium text-white">
            {stats.hsPercent.toFixed(0)}%
          </div>
        </div>

        {/* HLTV 1.0 */}
        <div className="text-center">
          <div className="text-xs text-gray-500 mb-1">Rating 1.0</div>
          <div
            className={`text-sm font-medium ${getRatingColor(stats.rating)}`}
          >
            {stats.rating.toFixed(2)}
          </div>
        </div>

        {/* Impact */}
        <div className="text-center">
          <div className="text-xs text-gray-500 mb-1">Impact</div>
          <div className="text-sm font-medium text-white">
            {((stats.rating2 - 0.1587) / 0.3).toFixed(2)}
          </div>
        </div>
      </div>
    </div>
  );
};
