import React from "react";
import type { Player } from "../../types/viewer";

interface SoundRadiusProps {
  players: Player[];
  currentTick: number;
  worldToScreen: (x: number, y: number) => { x: number; y: number };
  enabled: boolean;
  scale: number;
}

// CS2 sound radii in game units
const SOUND_RADII = {
  footstep_run: 1100, // Running footsteps
  footstep_walk: 600, // Walking (shift) - much quieter
  gun_shot: 2000, // Gunfire
  reload: 800, // Reload sound
  scope: 600, // AWP scope
  bomb_plant: 1000, // Bomb plant sound
  bomb_defuse: 800, // Defuse sound
};

export const SoundRadius: React.FC<SoundRadiusProps> = ({
  players,
  currentTick: _currentTick,
  worldToScreen,
  enabled,
  scale,
}) => {
  if (!enabled) return null;

  // Convert game units to screen pixels
  const unitsToPixels = (units: number) => units * scale * 0.1;

  return (
    <svg className="absolute inset-0 pointer-events-none z-5">
      {players
        .filter((p) => p.isAlive)
        .map((player) => {
          const pos = worldToScreen(player.position.x, player.position.y);
          const isRunning = !player.isCrouching; // Simplified: assume running if not crouching
          const soundRadius = isRunning
            ? SOUND_RADII.footstep_run
            : SOUND_RADII.footstep_walk;
          const radiusPx = unitsToPixels(soundRadius);

          return (
            <g key={player.steamId}>
              {/* Sound radius circle */}
              <circle
                cx={pos.x}
                cy={pos.y}
                r={radiusPx}
                fill="none"
                stroke={
                  player.team === "CT"
                    ? "rgba(59, 130, 246, 0.2)"
                    : "rgba(249, 115, 22, 0.2)"
                }
                strokeWidth="1"
                strokeDasharray="4,4"
              />

              {/* Inner walking radius */}
              <circle
                cx={pos.x}
                cy={pos.y}
                r={unitsToPixels(SOUND_RADII.footstep_walk)}
                fill={
                  player.team === "CT"
                    ? "rgba(59, 130, 246, 0.05)"
                    : "rgba(249, 115, 22, 0.05)"
                }
                stroke="none"
              />

              {/* Label */}
              <text
                x={pos.x}
                y={pos.y + radiusPx + 12}
                textAnchor="middle"
                className="text-[8px]"
                fill={player.team === "CT" ? "#60a5fa" : "#fb923c"}
                opacity={0.6}
              >
                {isRunning ? "🔊" : "🔇"}
              </text>
            </g>
          );
        })}
    </svg>
  );
};
