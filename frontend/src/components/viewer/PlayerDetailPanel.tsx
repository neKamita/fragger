import React from "react";
import type { Player } from "../../types/viewer";
import { X } from "lucide-react";

interface PlayerDetailPanelProps {
  player: Player | null;
  onClose: () => void;
  roundStats?: {
    kills: number;
    deaths: number;
    assists: number;
    damage: number;
    utilityDamage: number;
    flashAssists: number;
  };
  matchStats?: {
    kills: number;
    deaths: number;
    assists: number;
    adr: number;
    hsPercent: number;
    kast: number;
  };
}

export const PlayerDetailPanel: React.FC<PlayerDetailPanelProps> = ({
  player,
  onClose,
  roundStats = {
    kills: 0,
    deaths: 0,
    assists: 0,
    damage: 0,
    utilityDamage: 0,
    flashAssists: 0,
  },
  matchStats = {
    kills: 0,
    deaths: 0,
    assists: 0,
    adr: 0,
    hsPercent: 0,
    kast: 0,
  },
}) => {
  if (!player) return null;

  return (
    <div className="absolute right-4 top-1/2 -translate-y-1/2 z-20 w-72">
      <div
        className={`
        bg-gray-900/95 backdrop-blur-sm rounded-lg border
        ${player.team === "CT" ? "border-blue-600/50" : "border-orange-600/50"}
        shadow-xl
      `}
      >
        {/* Header */}
        <div
          className={`
          flex items-center justify-between px-4 py-3 border-b
          ${
            player.team === "CT"
              ? "border-blue-800/50 bg-blue-900/20"
              : "border-orange-800/50 bg-orange-900/20"
          }
        `}
        >
          <div className="flex items-center gap-2">
            <span
              className={`
              w-3 h-3 rounded-full
              ${
                player.isAlive
                  ? player.team === "CT"
                    ? "bg-blue-500"
                    : "bg-orange-500"
                  : "bg-gray-600"
              }
            `}
            />
            <span className="font-bold text-white">{player.name}</span>
          </div>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-white transition-colors"
          >
            <X size={16} />
          </button>
        </div>

        {/* Current Status */}
        <div className="p-4 border-b border-gray-700/50">
          <h4 className="text-xs text-gray-500 uppercase tracking-wider mb-2">
            Current Status
          </h4>
          <div className="grid grid-cols-3 gap-3">
            <div className="text-center">
              <div
                className={`text-lg font-bold ${
                  player.isAlive ? "text-green-400" : "text-red-400"
                }`}
              >
                {player.hp}
              </div>
              <div className="text-[10px] text-gray-500">HP</div>
            </div>
            <div className="text-center">
              <div className="text-lg font-bold text-blue-400">
                {player.armor}
              </div>
              <div className="text-[10px] text-gray-500">
                {player.hasHelmet ? "🪖 Armor" : "Armor"}
              </div>
            </div>
            <div className="text-center">
              <div className="text-lg font-bold text-green-400">
                ${player.money}
              </div>
              <div className="text-[10px] text-gray-500">Money</div>
            </div>
          </div>
        </div>

        {/* Weapons */}
        <div className="p-4 border-b border-gray-700/50">
          <h4 className="text-xs text-gray-500 uppercase tracking-wider mb-2">
            Weapons
          </h4>
          <div className="space-y-1 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-gray-400">Primary</span>
              <span className="text-white">
                {player.weapons.primary || "—"}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-400">Secondary</span>
              <span className="text-white">
                {player.weapons.secondary || "—"}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-400">Utility</span>
              <span className="text-white">
                {player.weapons.grenades?.join(", ") || "—"}
              </span>
            </div>
          </div>
          {player.hasDefuseKit && (
            <div className="mt-2 text-xs text-blue-400">🔧 Defuse Kit</div>
          )}
        </div>

        {/* Round Stats */}
        <div className="p-4 border-b border-gray-700/50">
          <h4 className="text-xs text-gray-500 uppercase tracking-wider mb-2">
            This Round
          </h4>
          <div className="grid grid-cols-3 gap-2 text-center">
            <div>
              <div className="text-lg font-bold text-white">
                {roundStats.kills}
              </div>
              <div className="text-[10px] text-gray-500">Kills</div>
            </div>
            <div>
              <div className="text-lg font-bold text-white">
                {roundStats.damage}
              </div>
              <div className="text-[10px] text-gray-500">Damage</div>
            </div>
            <div>
              <div className="text-lg font-bold text-white">
                {roundStats.flashAssists}
              </div>
              <div className="text-[10px] text-gray-500">Flash Assists</div>
            </div>
          </div>
        </div>

        {/* Match Stats */}
        <div className="p-4">
          <h4 className="text-xs text-gray-500 uppercase tracking-wider mb-2">
            Match Stats
          </h4>
          <div className="grid grid-cols-2 gap-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-500">K/D/A</span>
              <span className="text-white">
                {matchStats.kills}/{matchStats.deaths}/{matchStats.assists}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">ADR</span>
              <span className="text-white">{matchStats.adr.toFixed(1)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">HS%</span>
              <span className="text-white">{matchStats.hsPercent}%</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">KAST</span>
              <span className="text-white">{matchStats.kast}%</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
