import React from "react";
import { Users, Eye, RefreshCw, Shield, AlertTriangle } from "lucide-react";

interface TacticalStatsProps {
  stats: {
    tradeSuccessRate: number;
    avgTradeTime: number; // ms
    baitRating: number; // -1 to 1
    supportScore: number; // 0-100
    flashAssists: number;
    refragCount: number;
    dropsGiven: number;
    infoGatherScore: number;
    rotationTimingScore: number;
    fakeDetectionRate: number;
  };
}

export const TacticalStats: React.FC<TacticalStatsProps> = ({ stats }) => {
  const getBaitColor = (rating: number) => {
    if (rating >= 0.3) return "text-green-400";
    if (rating >= 0) return "text-yellow-400";
    if (rating >= -0.3) return "text-orange-400";
    return "text-red-400";
  };

  const getBaitLabel = (rating: number) => {
    if (rating >= 0.5) return "Team Player";
    if (rating >= 0.2) return "Supportive";
    if (rating >= -0.2) return "Balanced";
    if (rating >= -0.5) return "Selfish";
    return "Baiter";
  };

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-lg p-4">
      {/* Header */}
      <div className="flex items-center gap-2 mb-4">
        <Users size={18} className="text-blue-400" />
        <h3 className="font-semibold text-white">Tactical Awareness</h3>
      </div>

      {/* Bait Rating - Main Indicator */}
      <div className="bg-gray-800/50 rounded-lg p-3 mb-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-gray-400">Play Style</span>
          <span
            className={`text-sm font-medium ${getBaitColor(stats.baitRating)}`}
          >
            {getBaitLabel(stats.baitRating)}
          </span>
        </div>
        <div className="relative h-2 bg-gray-700 rounded-full">
          <div
            className="absolute h-full bg-gradient-to-r from-red-500 via-yellow-500 to-green-500 rounded-full opacity-30"
            style={{ width: "100%" }}
          />
          <div
            className="absolute w-3 h-3 bg-white rounded-full -top-0.5 transform -translate-x-1/2"
            style={{ left: `${(stats.baitRating + 1) * 50}%` }}
          />
        </div>
        <div className="flex justify-between text-[10px] text-gray-600 mt-1">
          <span>Baiter</span>
          <span>Team Player</span>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-3 mb-4">
        {/* Trade Rate */}
        <div className="text-center">
          <div className="flex items-center justify-center gap-1 mb-1">
            <RefreshCw size={12} className="text-green-400" />
            <span className="text-xs text-gray-500">Trade Rate</span>
          </div>
          <div className="text-lg font-bold text-white">
            {stats.tradeSuccessRate.toFixed(0)}%
          </div>
          <div className="text-[10px] text-gray-600">
            {stats.avgTradeTime.toFixed(0)}ms avg
          </div>
        </div>

        {/* Support Score */}
        <div className="text-center">
          <div className="flex items-center justify-center gap-1 mb-1">
            <Shield size={12} className="text-blue-400" />
            <span className="text-xs text-gray-500">Support</span>
          </div>
          <div className="text-lg font-bold text-white">
            {stats.supportScore.toFixed(0)}
          </div>
          <div className="text-[10px] text-gray-600">/100</div>
        </div>
      </div>

      {/* Support Details */}
      <div className="flex justify-between text-xs text-gray-400 mb-3 px-1">
        <span>Flash: {stats.flashAssists}</span>
        <span>Refrag: {stats.refragCount}</span>
        <span>Drops: {stats.dropsGiven}</span>
      </div>

      {/* Additional Metrics */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center gap-2">
            <Eye size={14} className="text-purple-400" />
            <span className="text-gray-400">Info Gather</span>
          </div>
          <span className="font-medium text-white">
            {stats.infoGatherScore.toFixed(0)}%
          </span>
        </div>

        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center gap-2">
            <RefreshCw size={14} className="text-cyan-400" />
            <span className="text-gray-400">Rotation</span>
          </div>
          <span className="font-medium text-white">
            {stats.rotationTimingScore.toFixed(0)}%
          </span>
        </div>

        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center gap-2">
            <AlertTriangle size={14} className="text-yellow-400" />
            <span className="text-gray-400">Fake Detection</span>
          </div>
          <span className="font-medium text-white">
            {stats.fakeDetectionRate.toFixed(0)}%
          </span>
        </div>
      </div>
    </div>
  );
};
