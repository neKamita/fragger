import React from "react";
import { DollarSign, TrendingUp, Shield, Crosshair } from "lucide-react";

interface EconomyStatsProps {
  economy: {
    totalMoneySpent: number;
    equipmentValue: number;
    ecoRoundsWon: number;
    ecoRoundsTotal: number;
    forceRoundsWon: number;
    forceRoundsTotal: number;
    ecoKills: number;
    antiEcoKills: number;
    saveRounds: number;
    damagePerDollar: number;
  };
}

export const EconomyStats: React.FC<EconomyStatsProps> = ({ economy }) => {
  const ecoWinRate =
    economy.ecoRoundsTotal > 0
      ? (economy.ecoRoundsWon / economy.ecoRoundsTotal) * 100
      : 0;

  const forceWinRate =
    economy.forceRoundsTotal > 0
      ? (economy.forceRoundsWon / economy.forceRoundsTotal) * 100
      : 0;

  const formatMoney = (value: number) => {
    if (value >= 1000000) return `${(value / 1000000).toFixed(1)}M`;
    if (value >= 1000) return `${(value / 1000).toFixed(0)}K`;
    return value.toString();
  };

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-lg p-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <DollarSign size={18} className="text-green-400" />
          <h3 className="font-semibold text-white">Economy</h3>
        </div>
        <div className="text-sm text-gray-400">
          ${formatMoney(economy.totalMoneySpent)} spent
        </div>
      </div>

      {/* Eco/Force Buy Stats */}
      <div className="grid grid-cols-2 gap-3 mb-4">
        {/* Eco Rounds */}
        <div className="bg-gray-800/50 rounded-lg p-3">
          <div className="flex items-center gap-2 mb-2">
            <Shield size={14} className="text-blue-400" />
            <span className="text-xs text-gray-400">Eco Rounds</span>
          </div>
          <div className="flex items-baseline gap-1">
            <span className="text-lg font-bold text-white">
              {economy.ecoRoundsWon}
            </span>
            <span className="text-gray-500">/{economy.ecoRoundsTotal}</span>
          </div>
          <div
            className={`text-xs ${
              ecoWinRate >= 30
                ? "text-green-400"
                : ecoWinRate >= 15
                ? "text-yellow-400"
                : "text-red-400"
            }`}
          >
            {ecoWinRate.toFixed(0)}% win rate
          </div>
        </div>

        {/* Force Buy */}
        <div className="bg-gray-800/50 rounded-lg p-3">
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp size={14} className="text-orange-400" />
            <span className="text-xs text-gray-400">Force Buy</span>
          </div>
          <div className="flex items-baseline gap-1">
            <span className="text-lg font-bold text-white">
              {economy.forceRoundsWon}
            </span>
            <span className="text-gray-500">/{economy.forceRoundsTotal}</span>
          </div>
          <div
            className={`text-xs ${
              forceWinRate >= 50
                ? "text-green-400"
                : forceWinRate >= 35
                ? "text-yellow-400"
                : "text-red-400"
            }`}
          >
            {forceWinRate.toFixed(0)}% win rate
          </div>
        </div>
      </div>

      {/* Kill Efficiency */}
      <div className="flex justify-between text-sm text-gray-400">
        <div className="flex items-center gap-1">
          <Crosshair size={12} />
          <span>Eco kills: {economy.ecoKills}</span>
        </div>
        <div>Anti-eco: {economy.antiEcoKills}</div>
        <div>Saves: {economy.saveRounds}</div>
      </div>
    </div>
  );
};
