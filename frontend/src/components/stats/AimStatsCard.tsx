import React from "react";
import { Crosshair, Zap, Target, Clock, Move } from "lucide-react";

interface AimStatsCardProps {
  stats: {
    accuracyPercent: number;
    headshotAccuracy: number;
    firstBulletAccuracy: number;
    averageReactionTime: number; // ms
    timeToKill: number; // ms
    sprayControlScore: number;
    tapKills: number;
    burstKills: number;
    sprayKills: number;
    movingAccuracy: number;
    quickScopeKills: number;
    hardScopeKills: number;
  };
}

export const AimStatsCard: React.FC<AimStatsCardProps> = ({ stats }) => {
  const getAccuracyColor = (acc: number) => {
    if (acc >= 30) return "text-green-400";
    if (acc >= 20) return "text-yellow-400";
    if (acc >= 10) return "text-orange-400";
    return "text-red-400";
  };

  const getReactionColor = (ms: number) => {
    if (ms <= 200) return "text-green-400";
    if (ms <= 300) return "text-yellow-400";
    if (ms <= 400) return "text-orange-400";
    return "text-red-400";
  };

  const totalKills = stats.tapKills + stats.burstKills + stats.sprayKills;
  const tapPercent = totalKills > 0 ? (stats.tapKills / totalKills) * 100 : 0;
  const burstPercent =
    totalKills > 0 ? (stats.burstKills / totalKills) * 100 : 0;
  const sprayPercent =
    totalKills > 0 ? (stats.sprayKills / totalKills) * 100 : 0;

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-lg p-4">
      {/* Header */}
      <div className="flex items-center gap-2 mb-4">
        <Crosshair size={18} className="text-red-400" />
        <h3 className="font-semibold text-white">Aim & Mechanics</h3>
      </div>

      {/* Main Stats Grid */}
      <div className="grid grid-cols-3 gap-3 mb-4">
        {/* Accuracy */}
        <div className="text-center">
          <div className="text-xs text-gray-500 mb-1">Accuracy</div>
          <div
            className={`text-xl font-bold ${getAccuracyColor(
              stats.accuracyPercent
            )}`}
          >
            {stats.accuracyPercent.toFixed(1)}%
          </div>
        </div>

        {/* First Bullet */}
        <div className="text-center">
          <div className="text-xs text-gray-500 mb-1">1st Bullet</div>
          <div
            className={`text-xl font-bold ${getAccuracyColor(
              stats.firstBulletAccuracy
            )}`}
          >
            {stats.firstBulletAccuracy.toFixed(1)}%
          </div>
        </div>

        {/* HS% */}
        <div className="text-center">
          <div className="text-xs text-gray-500 mb-1">HS %</div>
          <div
            className={`text-xl font-bold ${getAccuracyColor(
              stats.headshotAccuracy
            )}`}
          >
            {stats.headshotAccuracy.toFixed(1)}%
          </div>
        </div>
      </div>

      {/* Reaction & TTK */}
      <div className="grid grid-cols-2 gap-3 mb-4">
        <div className="bg-gray-800/50 rounded-lg p-3">
          <div className="flex items-center gap-2 mb-1">
            <Clock size={12} className="text-yellow-400" />
            <span className="text-xs text-gray-400">Reaction</span>
          </div>
          <div
            className={`text-lg font-bold ${getReactionColor(
              stats.averageReactionTime
            )}`}
          >
            {stats.averageReactionTime.toFixed(0)}ms
          </div>
        </div>

        <div className="bg-gray-800/50 rounded-lg p-3">
          <div className="flex items-center gap-2 mb-1">
            <Zap size={12} className="text-orange-400" />
            <span className="text-xs text-gray-400">Time to Kill</span>
          </div>
          <div className="text-lg font-bold text-white">
            {stats.timeToKill.toFixed(0)}ms
          </div>
        </div>
      </div>

      {/* Kill Type Distribution */}
      <div className="mb-4">
        <div className="text-xs text-gray-500 mb-2">Kill Style</div>
        <div className="flex h-3 rounded-full overflow-hidden">
          <div
            className="bg-green-500"
            style={{ width: `${tapPercent}%` }}
            title={`Tap: ${stats.tapKills}`}
          />
          <div
            className="bg-yellow-500"
            style={{ width: `${burstPercent}%` }}
            title={`Burst: ${stats.burstKills}`}
          />
          <div
            className="bg-red-500"
            style={{ width: `${sprayPercent}%` }}
            title={`Spray: ${stats.sprayKills}`}
          />
        </div>
        <div className="flex justify-between text-[10px] text-gray-600 mt-1">
          <span>Tap {stats.tapKills}</span>
          <span>Burst {stats.burstKills}</span>
          <span>Spray {stats.sprayKills}</span>
        </div>
      </div>

      {/* Spray Control */}
      <div className="flex items-center justify-between text-sm">
        <div className="flex items-center gap-2">
          <Target size={14} className="text-purple-400" />
          <span className="text-gray-400">Spray Control</span>
        </div>
        <span className="font-medium text-white">
          {stats.sprayControlScore.toFixed(0)}/100
        </span>
      </div>

      {/* Moving Accuracy */}
      <div className="flex items-center justify-between text-sm mt-2">
        <div className="flex items-center gap-2">
          <Move size={14} className="text-blue-400" />
          <span className="text-gray-400">Moving Acc</span>
        </div>
        <span
          className={`font-medium ${getAccuracyColor(stats.movingAccuracy)}`}
        >
          {stats.movingAccuracy.toFixed(1)}%
        </span>
      </div>
    </div>
  );
};
