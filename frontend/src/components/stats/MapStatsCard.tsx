import React from "react";
import { MapPin, Star, TrendingUp, TrendingDown } from "lucide-react";

interface MapData {
  map: string;
  matchCount: number;
  winRate: number;
  rating: number;
  kdRatio: number;
}

interface MapStatsCardProps {
  maps: MapData[];
}

export const MapStatsCard: React.FC<MapStatsCardProps> = ({ maps }) => {
  const getRatingColor = (r: number) => {
    if (r >= 1.15) return "text-green-400";
    if (r >= 0.95) return "text-yellow-400";
    return "text-red-400";
  };

  const getWinRateIcon = (rate: number) => {
    if (rate >= 55) return <TrendingUp size={12} className="text-green-400" />;
    if (rate <= 45) return <TrendingDown size={12} className="text-red-400" />;
    return null;
  };

  // Sort by rating
  const sortedMaps = [...maps].sort((a, b) => b.rating - a.rating);
  const bestMap = sortedMaps[0];
  const worstMap = sortedMaps[sortedMaps.length - 1];

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-lg p-4">
      {/* Header */}
      <div className="flex items-center gap-2 mb-4">
        <MapPin size={18} className="text-cyan-400" />
        <h3 className="font-semibold text-white">Map Performance</h3>
      </div>

      {/* Best/Worst */}
      <div className="grid grid-cols-2 gap-3 mb-4">
        <div className="bg-green-900/20 rounded-lg p-2">
          <div className="flex items-center gap-1 text-xs text-green-400 mb-1">
            <Star size={10} />
            <span>Best Map</span>
          </div>
          <div className="text-sm font-medium text-white">{bestMap?.map}</div>
          <div className="text-xs text-gray-400">
            {bestMap?.rating.toFixed(2)} rating
          </div>
        </div>
        <div className="bg-red-900/20 rounded-lg p-2">
          <div className="flex items-center gap-1 text-xs text-red-400 mb-1">
            <TrendingDown size={10} />
            <span>Needs Work</span>
          </div>
          <div className="text-sm font-medium text-white">{worstMap?.map}</div>
          <div className="text-xs text-gray-400">
            {worstMap?.rating.toFixed(2)} rating
          </div>
        </div>
      </div>

      {/* All Maps */}
      <div className="space-y-2">
        {sortedMaps.map((m) => (
          <div key={m.map} className="flex items-center gap-3 text-sm">
            <div className="w-16 text-gray-400 truncate">{m.map}</div>
            <div className="flex-1 flex items-center gap-2">
              <span className={getRatingColor(m.rating)}>
                {m.rating.toFixed(2)}
              </span>
              <span className="text-gray-600">|</span>
              <span className="text-gray-400">{m.winRate.toFixed(0)}%</span>
              {getWinRateIcon(m.winRate)}
            </div>
            <div className="text-xs text-gray-500">{m.matchCount} games</div>
          </div>
        ))}
      </div>
    </div>
  );
};
