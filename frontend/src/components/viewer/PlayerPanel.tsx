import React from "react";
import type { Player } from "../../types/viewer";

interface PlayerPanelProps {
  players: Player[];
  team: "CT" | "T";
  teamScore?: number;
  onPlayerClick?: (steamId: string) => void;
  focusedPlayerId?: string | null;
}

export const PlayerPanel: React.FC<PlayerPanelProps> = ({
  players,
  team,
  teamScore = 0,
  onPlayerClick,
  focusedPlayerId,
}) => {
  const teamPlayers = players.filter((p) => p.team === team);
  const teamColor = team === "CT" ? "blue" : "orange";
  const teamName = team === "CT" ? "Counter-Terrorists" : "Terrorists";
  const bgGradient =
    team === "CT"
      ? "from-blue-900/50 to-gray-900"
      : "from-orange-900/50 to-gray-900";

  return (
    <div
      className={`bg-gradient-to-b ${bgGradient} rounded-lg overflow-hidden`}
    >
      {/* Team Header */}
      <div
        className={`px-3 py-2 border-b border-gray-700 flex items-center justify-between`}
      >
        <span className={`text-${teamColor}-400 font-bold text-sm`}>
          {teamName}
        </span>
        <span className="text-white font-bold text-lg">{teamScore}</span>
      </div>

      {/* Player List */}
      <div className="divide-y divide-gray-800">
        {teamPlayers.map((player) => (
          <div
            key={player.steamId}
            onClick={() => onPlayerClick?.(player.steamId)}
            className={`px-3 py-2 cursor-pointer transition-colors ${
              focusedPlayerId === player.steamId
                ? "bg-gray-700"
                : "hover:bg-gray-800"
            } ${!player.isAlive ? "opacity-50" : ""}`}
          >
            {/* Player Row */}
            <div className="flex items-center gap-2">
              {/* HP Bar */}
              <div className="w-8 text-right">
                <span
                  className={`text-xs font-mono ${
                    player.hp > 50
                      ? "text-green-400"
                      : player.hp > 25
                      ? "text-yellow-400"
                      : "text-red-400"
                  }`}
                >
                  {player.isAlive ? player.hp : "☠"}
                </span>
              </div>

              {/* Name */}
              <span className="flex-1 text-sm text-white truncate">
                {player.name}
              </span>

              {/* Money */}
              <span className="text-xs text-green-400 font-mono">
                ${player.money}
              </span>
            </div>

            {/* Weapon & Equipment Row */}
            {player.isAlive && (
              <div className="flex items-center gap-1 mt-1 ml-10">
                {/* Active Weapon */}
                <span className="text-xs text-gray-400 bg-gray-700 px-1 rounded">
                  {player.weapons.active}
                </span>

                {/* Armor indicator */}
                {player.armor > 0 && (
                  <span className="text-xs text-blue-400">
                    {player.hasHelmet ? "🛡️H" : "🛡️"}
                  </span>
                )}

                {/* Defuse kit */}
                {player.hasDefuseKit && <span className="text-xs">🔧</span>}

                {/* Flash indicator */}
                {player.flashDuration > 0 && (
                  <span className="text-xs text-yellow-300 animate-pulse">
                    ⚡
                  </span>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
