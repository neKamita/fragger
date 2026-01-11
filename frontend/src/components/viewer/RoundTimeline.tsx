import React from "react";
import type { Round } from "../../types/viewer";

interface RoundTimelineProps {
  rounds: Round[];
  currentRound: number;
  currentTick: number;
  onRoundSelect: (roundNumber: number) => void;
}

export const RoundTimeline: React.FC<RoundTimelineProps> = ({
  rounds,
  currentRound,
  currentTick,
  onRoundSelect,
}) => {
  return (
    <div className="bg-gray-800 border-b border-gray-700 px-4 py-2">
      <div className="flex items-center gap-1 overflow-x-auto">
        {rounds.map((round) => {
          const isActive = round.number === currentRound;
          const isPast = round.endTick < currentTick;
          const winnerColor =
            round.winner === "CT" ? "bg-blue-500" : "bg-orange-500";

          return (
            <button
              key={round.number}
              onClick={() => onRoundSelect(round.number)}
              className={`
                relative flex-shrink-0 w-8 h-8 rounded text-xs font-bold
                transition-all duration-200
                ${
                  isActive
                    ? "ring-2 ring-white scale-110 z-10"
                    : "hover:scale-105"
                }
                ${isPast ? winnerColor : "bg-gray-600"}
                ${!isPast && !isActive ? "opacity-50" : ""}
              `}
            >
              <span className="absolute inset-0 flex items-center justify-center text-white">
                {round.number}
              </span>

              {/* Round win reason indicator */}
              {isPast && round.reason && (
                <span className="absolute -bottom-0.5 left-1/2 -translate-x-1/2 text-[8px]">
                  {round.reason === "elimination" && "💀"}
                  {round.reason === "bomb_exploded" && "💥"}
                  {round.reason === "bomb_defused" && "🛠️"}
                  {round.reason === "time" && "⏱️"}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Legend */}
      <div className="flex items-center gap-4 mt-2 text-xs text-gray-400">
        <div className="flex items-center gap-1">
          <div className="w-3 h-3 bg-blue-500 rounded" />
          <span>CT Win</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="w-3 h-3 bg-orange-500 rounded" />
          <span>T Win</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="w-3 h-3 bg-gray-600 rounded opacity-50" />
          <span>Upcoming</span>
        </div>
      </div>
    </div>
  );
};
