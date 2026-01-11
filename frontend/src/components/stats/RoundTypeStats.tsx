import React from "react";
import {
  DollarSign,
  Trophy,
  Clock,
  TrendingUp,
  AlertTriangle,
} from "lucide-react";

interface RoundTypeStatsProps {
  stats: {
    pistolWinRate: number;
    pistolRating: number;
    ecoWinRate: number;
    forceWinRate: number;
    fullBuyWinRate: number;
    fullBuyRating: number;
    antiEcoDeaths: number;
    overtimeWinRate: number;
    overtimeRating: number;
    comebackRating: number;
  };
}

export const RoundTypeStats: React.FC<RoundTypeStatsProps> = ({ stats }) => {
  const getWinRateColor = (rate: number, expected: number) => {
    if (rate >= expected + 10) return "text-green-400";
    if (rate >= expected - 10) return "text-yellow-400";
    return "text-red-400";
  };

  const roundTypes = [
    {
      label: "Pistol",
      icon: Trophy,
      winRate: stats.pistolWinRate,
      expected: 50,
      color: "text-yellow-400",
      extra: `${stats.pistolRating.toFixed(2)} rating`,
    },
    {
      label: "Eco",
      icon: DollarSign,
      winRate: stats.ecoWinRate,
      expected: 20,
      color: "text-red-400",
      extra: null,
    },
    {
      label: "Force",
      icon: TrendingUp,
      winRate: stats.forceWinRate,
      expected: 40,
      color: "text-orange-400",
      extra: null,
    },
    {
      label: "Full Buy",
      icon: Trophy,
      winRate: stats.fullBuyWinRate,
      expected: 50,
      color: "text-green-400",
      extra: `${stats.fullBuyRating.toFixed(2)} rating`,
    },
  ];

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-lg p-4">
      {/* Header */}
      <div className="flex items-center gap-2 mb-4">
        <DollarSign size={18} className="text-green-400" />
        <h3 className="font-semibold text-white">Round Type Performance</h3>
      </div>

      {/* Round Types */}
      <div className="space-y-3">
        {roundTypes.map((rt) => (
          <div key={rt.label} className="flex items-center gap-3">
            <rt.icon size={14} className={rt.color} />
            <div className="w-16 text-sm text-gray-400">{rt.label}</div>
            <div className="flex-1 h-2 bg-gray-800 rounded-full overflow-hidden">
              <div
                className={`h-full ${
                  rt.winRate >= rt.expected ? "bg-green-500" : "bg-orange-500"
                }`}
                style={{ width: `${Math.min(rt.winRate, 100)}%` }}
              />
            </div>
            <div
              className={`w-12 text-right text-sm ${getWinRateColor(
                rt.winRate,
                rt.expected
              )}`}
            >
              {rt.winRate.toFixed(0)}%
            </div>
          </div>
        ))}
      </div>

      {/* Special Rounds */}
      <div className="mt-4 pt-3 border-t border-gray-800 grid grid-cols-2 gap-3">
        {/* Overtime */}
        <div className="bg-gray-800/50 rounded-lg p-2">
          <div className="flex items-center gap-1 text-xs text-gray-400 mb-1">
            <Clock size={10} />
            <span>Overtime</span>
          </div>
          <div className="text-sm font-medium text-white">
            {stats.overtimeWinRate.toFixed(0)}%
          </div>
          <div className="text-[10px] text-gray-500">
            {stats.overtimeRating.toFixed(2)} rating
          </div>
        </div>

        {/* Comeback */}
        <div className="bg-gray-800/50 rounded-lg p-2">
          <div className="flex items-center gap-1 text-xs text-gray-400 mb-1">
            <TrendingUp size={10} />
            <span>Comeback</span>
          </div>
          <div className="text-sm font-medium text-white">
            {stats.comebackRating.toFixed(2)}
          </div>
          <div className="text-[10px] text-gray-500">rating when behind</div>
        </div>
      </div>

      {/* Anti-eco discipline */}
      {stats.antiEcoDeaths > 3 && (
        <div className="mt-3 flex items-center gap-1 text-xs text-orange-400">
          <AlertTriangle size={12} />
          <span>{stats.antiEcoDeaths} deaths in anti-eco rounds</span>
        </div>
      )}
    </div>
  );
};
