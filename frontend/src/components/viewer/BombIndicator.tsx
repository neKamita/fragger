import React from "react";
import type { BombState } from "../../types/events";
import {
  calculateBombTimeRemaining,
  calculateDefuseProgress,
  canDefuseInTime,
  getBombTimerTicks,
} from "../../types/events";

interface BombIndicatorProps {
  bombState: BombState;
  currentTick: number;
  worldToScreen: (x: number, y: number) => { x: number; y: number };
}

export const BombIndicator: React.FC<BombIndicatorProps> = ({
  bombState,
  currentTick,
  worldToScreen,
}) => {
  if (!bombState.isPlanted || !bombState.position || !bombState.plantTick) {
    return null;
  }

  const screenPos = worldToScreen(bombState.position.x, bombState.position.y);
  const timeRemaining = calculateBombTimeRemaining(
    currentTick,
    bombState.plantTick
  );
  const progress =
    1 - (currentTick - bombState.plantTick) / getBombTimerTicks();

  // Color based on time remaining
  const isUrgent = timeRemaining < 10;
  const isCritical = timeRemaining < 5;

  // Defuse progress
  const defuseProgress = bombState.defuseStartTick
    ? calculateDefuseProgress(
        currentTick,
        bombState.defuseStartTick,
        bombState.hasKit
      )
    : 0;

  const canDefuse = bombState.defuseStartTick
    ? canDefuseInTime(timeRemaining, defuseProgress, bombState.hasKit)
    : true;

  return (
    <>
      {/* Bomb marker on map */}
      <div
        className="absolute pointer-events-none"
        style={{
          left: screenPos.x - 15,
          top: screenPos.y - 15,
          width: 30,
          height: 30,
        }}
      >
        {/* Pulsing bomb icon */}
        <div
          className={`
          w-full h-full rounded-full flex items-center justify-center
          ${
            isCritical
              ? "bg-red-600 animate-pulse"
              : isUrgent
              ? "bg-orange-500"
              : "bg-yellow-500"
          }
          shadow-lg
        `}
        >
          <span className="text-white text-lg">💣</span>
        </div>

        {/* Progress ring */}
        <svg className="absolute inset-0" viewBox="0 0 30 30">
          <circle
            cx="15"
            cy="15"
            r="13"
            fill="none"
            stroke="rgba(255,255,255,0.3)"
            strokeWidth="2"
          />
          <circle
            cx="15"
            cy="15"
            r="13"
            fill="none"
            stroke={isCritical ? "#ef4444" : isUrgent ? "#f97316" : "#eab308"}
            strokeWidth="2"
            strokeDasharray={`${progress * 82} 82`}
            strokeLinecap="round"
            transform="rotate(-90 15 15)"
          />
        </svg>
      </div>

      {/* Timer display */}
      <div
        className="absolute bg-black/80 rounded px-2 py-1 pointer-events-none"
        style={{
          left: screenPos.x - 20,
          top: screenPos.y + 20,
        }}
      >
        <span
          className={`font-mono font-bold text-sm ${
            isCritical
              ? "text-red-500"
              : isUrgent
              ? "text-orange-400"
              : "text-yellow-400"
          }`}
        >
          {timeRemaining.toFixed(1)}s
        </span>
      </div>

      {/* Defuse progress bar */}
      {bombState.defuseStartTick && defuseProgress > 0 && (
        <div
          className="absolute pointer-events-none"
          style={{
            left: screenPos.x - 30,
            top: screenPos.y + 40,
            width: 60,
          }}
        >
          <div className="bg-gray-700 rounded-full h-2 overflow-hidden">
            <div
              className={`h-full transition-all ${
                canDefuse ? "bg-blue-500" : "bg-red-500"
              }`}
              style={{ width: `${defuseProgress * 100}%` }}
            />
          </div>
          <div className="text-center text-[10px] text-gray-400 mt-0.5">
            {bombState.hasKit ? "🔧" : ""} Defusing
          </div>
        </div>
      )}
    </>
  );
};
