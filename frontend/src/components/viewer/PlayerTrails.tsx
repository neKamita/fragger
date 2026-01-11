import React from "react";
import type { Player } from "../../types/viewer";

interface PlayerTrailsProps {
  playerHistory: Map<string, Array<{ x: number; y: number; tick: number }>>;
  currentTick: number;
  trailLength: number; // in ticks
  worldToScreen: (x: number, y: number) => { x: number; y: number };
  players: Player[];
}

export const PlayerTrails: React.FC<PlayerTrailsProps> = ({
  playerHistory,
  currentTick,
  trailLength,
  worldToScreen,
  players,
}) => {
  return (
    <svg
      className="absolute inset-0 pointer-events-none"
      style={{ overflow: "visible" }}
    >
      {Array.from(playerHistory.entries()).map(([steamId, positions]) => {
        const player = players.find((p) => p.steamId === steamId);
        if (!player) return null;

        // Filter positions within trail length
        const trailPositions = positions.filter(
          (p) => p.tick >= currentTick - trailLength && p.tick <= currentTick
        );

        if (trailPositions.length < 2) return null;

        const teamColor = player.team === "CT" ? "#3b82f6" : "#f97316";

        // Create path
        const pathData = trailPositions
          .map((pos, i) => {
            const screen = worldToScreen(pos.x, pos.y);
            return `${i === 0 ? "M" : "L"} ${screen.x} ${screen.y}`;
          })
          .join(" ");

        // Calculate opacity gradient
        return (
          <g key={steamId}>
            <defs>
              <linearGradient
                id={`trail-${steamId}`}
                x1="0%"
                y1="0%"
                x2="100%"
                y2="0%"
              >
                <stop offset="0%" stopColor={teamColor} stopOpacity="0" />
                <stop offset="100%" stopColor={teamColor} stopOpacity="0.6" />
              </linearGradient>
            </defs>
            <path
              d={pathData}
              fill="none"
              stroke={`url(#trail-${steamId})`}
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
        );
      })}
    </svg>
  );
};

// Hook to manage player position history
export function usePlayerHistory(maxHistoryLength = 640) {
  // 10 seconds at 64 tick
  const historyRef = React.useRef<
    Map<string, Array<{ x: number; y: number; tick: number }>>
  >(new Map());

  const addPositions = React.useCallback(
    (players: Player[], tick: number) => {
      players.forEach((player) => {
        if (!player.isAlive) return;

        const history = historyRef.current.get(player.steamId) || [];

        // Add new position
        history.push({
          x: player.position.x,
          y: player.position.y,
          tick,
        });

        // Trim old positions
        while (
          history.length > 0 &&
          history[0].tick < tick - maxHistoryLength
        ) {
          history.shift();
        }

        historyRef.current.set(player.steamId, history);
      });
    },
    [maxHistoryLength]
  );

  const clearHistory = React.useCallback(() => {
    historyRef.current.clear();
  }, []);

  return {
    playerHistory: historyRef.current,
    addPositions,
    clearHistory,
  };
}
