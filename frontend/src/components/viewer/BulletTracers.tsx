import React from "react";

interface Shot {
  id: string;
  tick: number;
  shooterPosition: { x: number; y: number };
  hitPosition: { x: number; y: number };
  isHeadshot: boolean;
  isWallbang: boolean;
  damage: number;
}

interface BulletTracersProps {
  shots: Shot[];
  currentTick: number;
  worldToScreen: (x: number, y: number) => { x: number; y: number };
  enabled: boolean;
  duration?: number; // How many ticks to show tracer
}

export const BulletTracers: React.FC<BulletTracersProps> = ({
  shots,
  currentTick,
  worldToScreen,
  enabled,
  duration = 32, // 0.5s at 64 tick
}) => {
  if (!enabled) return null;

  // Filter shots within duration
  const activeShots = shots.filter(
    (shot) => currentTick >= shot.tick && currentTick <= shot.tick + duration
  );

  return (
    <svg className="absolute inset-0 pointer-events-none z-10">
      <defs>
        {/* Gradient for tracer fade */}
        <linearGradient id="tracerGradient" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#fbbf24" stopOpacity="0.8" />
          <stop offset="100%" stopColor="#fbbf24" stopOpacity="0" />
        </linearGradient>

        {/* Headshot gradient */}
        <linearGradient id="headshotGradient" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#ef4444" stopOpacity="1" />
          <stop offset="100%" stopColor="#ef4444" stopOpacity="0" />
        </linearGradient>

        {/* Wallbang pattern */}
        <pattern
          id="wallbangPattern"
          width="8"
          height="8"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M0 4h8"
            stroke="#a855f7"
            strokeWidth="1"
            strokeDasharray="2,2"
          />
        </pattern>
      </defs>

      {activeShots.map((shot) => {
        const from = worldToScreen(
          shot.shooterPosition.x,
          shot.shooterPosition.y
        );
        const to = worldToScreen(shot.hitPosition.x, shot.hitPosition.y);
        const progress = 1 - (currentTick - shot.tick) / duration;
        const opacity = Math.max(0.2, progress);

        return (
          <g key={shot.id}>
            {/* Main tracer line */}
            <line
              x1={from.x}
              y1={from.y}
              x2={to.x}
              y2={to.y}
              stroke={
                shot.isWallbang
                  ? "#a855f7" // Purple for wallbang
                  : shot.isHeadshot
                  ? "#ef4444" // Red for headshot
                  : "#fbbf24" // Yellow for body
              }
              strokeWidth={shot.isHeadshot ? 2.5 : 1.5}
              strokeOpacity={opacity}
              strokeDasharray={shot.isWallbang ? "4,4" : undefined}
            />

            {/* Hit marker */}
            {shot.isHeadshot && (
              <circle
                cx={to.x}
                cy={to.y}
                r={4}
                fill="none"
                stroke="#ef4444"
                strokeWidth="2"
                opacity={opacity}
              />
            )}

            {/* Wallbang indicator */}
            {shot.isWallbang && (
              <text
                x={to.x + 8}
                y={to.y - 8}
                className="text-[8px] fill-purple-400"
                opacity={opacity}
              >
                WB
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
};

export type { Shot };
