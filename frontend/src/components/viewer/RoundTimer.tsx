import React from "react";

interface RoundTimerProps {
  currentTick: number;
  roundStartTick: number;
  roundDuration?: number; // in seconds, default 115 (1:55)
  bombPlanted?: boolean;
  bombPlantTick?: number;
}

const TICK_RATE = 64;
const BOMB_TIMER_SECONDS = 40;
const DEFAULT_ROUND_DURATION = 115; // 1:55 in seconds

export const RoundTimer: React.FC<RoundTimerProps> = ({
  currentTick,
  roundStartTick,
  roundDuration = DEFAULT_ROUND_DURATION,
  bombPlanted = false,
  bombPlantTick = 0,
}) => {
  // Calculate remaining time
  const elapsedTicks = currentTick - roundStartTick;
  const elapsedSeconds = elapsedTicks / TICK_RATE;

  let remainingSeconds: number;
  let isBombTimer = false;

  if (bombPlanted && bombPlantTick > 0) {
    // Bomb timer mode
    const bombElapsed = (currentTick - bombPlantTick) / TICK_RATE;
    remainingSeconds = BOMB_TIMER_SECONDS - bombElapsed;
    isBombTimer = true;
  } else {
    // Round timer mode
    remainingSeconds = roundDuration - elapsedSeconds;
  }

  remainingSeconds = Math.max(0, remainingSeconds);

  const minutes = Math.floor(remainingSeconds / 60);
  const seconds = Math.floor(remainingSeconds % 60);
  const formattedTime = `${minutes}:${seconds.toString().padStart(2, "0")}`;

  // Color based on urgency
  const isUrgent = remainingSeconds < 30;
  const isCritical = remainingSeconds < 10;

  // Progress for visual indicator
  const totalDuration = isBombTimer ? BOMB_TIMER_SECONDS : roundDuration;
  const progress = remainingSeconds / totalDuration;

  return (
    <div className="absolute top-4 left-1/2 -translate-x-1/2 z-10">
      <div
        className={`
        flex flex-col items-center bg-gray-900/90 backdrop-blur-sm rounded-lg px-4 py-2 border
        ${
          isBombTimer
            ? isCritical
              ? "border-red-500 animate-pulse"
              : "border-orange-500"
            : "border-gray-700"
        }
      `}
      >
        {/* Timer Label */}
        <span
          className={`text-[10px] font-medium uppercase tracking-wider ${
            isBombTimer ? "text-red-400" : "text-gray-500"
          }`}
        >
          {isBombTimer ? "💣 Bomb" : "Round"}
        </span>

        {/* Timer */}
        <span
          className={`text-2xl font-mono font-bold ${
            isCritical
              ? "text-red-500"
              : isUrgent
              ? "text-orange-400"
              : isBombTimer
              ? "text-red-400"
              : "text-white"
          }`}
        >
          {formattedTime}
        </span>

        {/* Progress Bar */}
        <div className="w-24 h-1 bg-gray-700 rounded-full mt-1 overflow-hidden">
          <div
            className={`h-full transition-all duration-200 ${
              isCritical
                ? "bg-red-500"
                : isUrgent
                ? "bg-orange-500"
                : isBombTimer
                ? "bg-red-400"
                : "bg-blue-500"
            }`}
            style={{ width: `${progress * 100}%` }}
          />
        </div>
      </div>
    </div>
  );
};
