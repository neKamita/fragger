import React from "react";
import { Flame, Wind, Zap, Eye } from "lucide-react";

interface UtilityStatsProps {
  utility: {
    flashAssists: number;
    enemiesFlashed: number;
    flashesThrown: number;
    heDamage: number;
    heThrown: number;
    molotovDamage: number;
    molotovThrown: number;
    smokesThrown: number;
    utilityDamagePerRound: number;
  };
  rounds: number;
}

export const UtilityStats: React.FC<UtilityStatsProps> = ({
  utility,
  rounds,
}) => {
  const flashEfficiency =
    utility.flashesThrown > 0
      ? (utility.enemiesFlashed / utility.flashesThrown).toFixed(2)
      : "0.00";

  const heDamagePerNade =
    utility.heThrown > 0
      ? (utility.heDamage / utility.heThrown).toFixed(1)
      : "0.0";

  const stats = [
    {
      icon: Eye,
      label: "Flash Assists",
      value: utility.flashAssists,
      subtext: `${flashEfficiency} enemies/flash`,
      color: "text-yellow-400",
    },
    {
      icon: Zap,
      label: "HE Damage",
      value: utility.heDamage,
      subtext: `${heDamagePerNade} dmg/nade`,
      color: "text-orange-400",
    },
    {
      icon: Flame,
      label: "Fire Damage",
      value: utility.molotovDamage,
      subtext: `${utility.molotovThrown} thrown`,
      color: "text-red-400",
    },
    {
      icon: Wind,
      label: "Smokes",
      value: utility.smokesThrown,
      subtext: `${(utility.smokesThrown / rounds).toFixed(1)}/round`,
      color: "text-gray-400",
    },
  ];

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-lg p-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-white">Utility Usage</h3>
        <div className="text-sm text-gray-400">
          {utility.utilityDamagePerRound.toFixed(1)} UDR
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-3">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="bg-gray-800/50 rounded-lg p-3 text-center"
          >
            <stat.icon size={18} className={`mx-auto mb-2 ${stat.color}`} />
            <div className="text-lg font-bold text-white">{stat.value}</div>
            <div className="text-xs text-gray-500">{stat.label}</div>
            <div className="text-xs text-gray-600 mt-1">{stat.subtext}</div>
          </div>
        ))}
      </div>
    </div>
  );
};
