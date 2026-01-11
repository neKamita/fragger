import React from "react";
import type { Player } from "../../types/viewer";

interface EconomyBarProps {
  players: Player[];
  ctScore: number;
  tScore: number;
}

export const EconomyBar: React.FC<EconomyBarProps> = ({
  players,
  ctScore,
  tScore,
}) => {
  const ctPlayers = players.filter((p) => p.team === "CT");
  const tPlayers = players.filter((p) => p.team === "T");

  const ctTotalMoney = ctPlayers.reduce((sum, p) => sum + p.money, 0);
  const tTotalMoney = tPlayers.reduce((sum, p) => sum + p.money, 0);

  const ctAlivePlayers = ctPlayers.filter((p) => p.isAlive).length;
  const tAlivePlayers = tPlayers.filter((p) => p.isAlive).length;

  // Determine economy status (standard CS2 thresholds)
  // Full Buy: $4500+ avg (can afford rifle + utility)
  // Force Buy: $2500+ avg (can afford pistol/SMG + some utility)
  // Half Buy: $1500+ avg (can afford armor + pistol)
  // Eco: below $1500 avg
  const getEconomyStatus = (
    totalMoney: number,
    playerCount: number
  ): string => {
    const avgMoney = playerCount > 0 ? totalMoney / playerCount : 0;
    if (avgMoney >= 4500) return "Full Buy";
    if (avgMoney >= 2500) return "Force Buy";
    if (avgMoney >= 1500) return "Half Buy";
    return "Eco";
  };

  const ctStatus = getEconomyStatus(ctTotalMoney, ctPlayers.length);
  const tStatus = getEconomyStatus(tTotalMoney, tPlayers.length);

  const maxMoney = Math.max(ctTotalMoney, tTotalMoney, 1);
  const ctBarWidth = (ctTotalMoney / maxMoney) * 100;
  const tBarWidth = (tTotalMoney / maxMoney) * 100;

  return (
    <div className="bg-gray-900/90 backdrop-blur-sm border-b border-gray-700 px-4 py-2">
      <div className="flex items-center justify-between gap-4">
        {/* CT Side */}
        <div className="flex-1">
          <div className="flex items-center justify-between mb-1">
            <div className="flex items-center gap-2">
              <span className="text-blue-400 font-bold text-sm">CT</span>
              <span className="text-xs text-gray-400">
                {ctAlivePlayers}/{ctPlayers.length} alive
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-blue-300 bg-blue-900/50 px-1.5 py-0.5 rounded">
                {ctStatus}
              </span>
              <span className="text-sm font-mono text-green-400">
                ${ctTotalMoney.toLocaleString()}
              </span>
            </div>
          </div>
          <div className="h-1.5 bg-gray-700 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-blue-600 to-blue-400 transition-all duration-300"
              style={{ width: `${ctBarWidth}%` }}
            />
          </div>
        </div>

        {/* Score */}
        <div className="flex items-center gap-2 px-4">
          <span className="text-2xl font-bold text-blue-400">{ctScore}</span>
          <span className="text-gray-500">:</span>
          <span className="text-2xl font-bold text-orange-400">{tScore}</span>
        </div>

        {/* T Side */}
        <div className="flex-1">
          <div className="flex items-center justify-between mb-1">
            <div className="flex items-center gap-2">
              <span className="text-sm font-mono text-green-400">
                ${tTotalMoney.toLocaleString()}
              </span>
              <span className="text-xs text-orange-300 bg-orange-900/50 px-1.5 py-0.5 rounded">
                {tStatus}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-gray-400">
                {tAlivePlayers}/{tPlayers.length} alive
              </span>
              <span className="text-orange-400 font-bold text-sm">T</span>
            </div>
          </div>
          <div className="h-1.5 bg-gray-700 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-l from-orange-600 to-orange-400 transition-all duration-300 ml-auto"
              style={{ width: `${tBarWidth}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
