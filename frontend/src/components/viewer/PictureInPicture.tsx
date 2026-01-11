import React from "react";
import type { Player } from "../../types/viewer";
import { X, Maximize2 } from "lucide-react";

interface PictureInPictureProps {
  player: Player | null;
  mapName: string;
  visible: boolean;
  onClose: () => void;
  onExpand: () => void;
  worldToScreen: (x: number, y: number) => { x: number; y: number };
}

export const PictureInPicture: React.FC<PictureInPictureProps> = ({
  player,
  mapName,
  visible,
  onClose,
  onExpand,
  worldToScreen: _worldToScreen,
}) => {
  if (!visible || !player) return null;

  return (
    <div className="absolute bottom-24 right-4 z-30 w-64 h-48">
      <div
        className={`
        relative w-full h-full bg-gray-900/95 backdrop-blur-sm rounded-lg
        border-2 overflow-hidden shadow-2xl
        ${player.team === "CT" ? "border-blue-500/50" : "border-orange-500/50"}
      `}
      >
        {/* Header */}
        <div
          className={`
          absolute top-0 left-0 right-0 z-10 flex items-center justify-between
          px-2 py-1 bg-gradient-to-b from-black/80 to-transparent
        `}
        >
          <div className="flex items-center gap-1">
            <span
              className={`
              w-2 h-2 rounded-full
              ${
                player.isAlive
                  ? player.team === "CT"
                    ? "bg-blue-500"
                    : "bg-orange-500"
                  : "bg-gray-500"
              }
            `}
            />
            <span className="text-xs font-medium text-white">
              {player.name}
            </span>
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={onExpand}
              className="p-0.5 text-gray-400 hover:text-white transition-colors"
              title="Expand"
            >
              <Maximize2 size={12} />
            </button>
            <button
              onClick={onClose}
              className="p-0.5 text-gray-400 hover:text-white transition-colors"
              title="Close"
            >
              <X size={12} />
            </button>
          </div>
        </div>

        {/* Mini Map */}
        <div className="absolute inset-0">
          <img
            src={`/assets/maps/${mapName}_radar.png`}
            alt={mapName}
            className="w-full h-full object-cover opacity-40"
          />

          {/* Player marker centered */}
          <div
            className="absolute"
            style={{
              left: "50%",
              top: "50%",
              transform: "translate(-50%, -50%)",
            }}
          >
            {/* FOV cone */}
            <div
              className={`absolute w-16 h-16 -translate-x-1/2 -translate-y-1/2 ${
                player.team === "CT" ? "bg-blue-500/20" : "bg-orange-500/20"
              }`}
              style={{
                clipPath: "polygon(50% 50%, 20% 0%, 80% 0%)",
                transform: `rotate(${player.viewAngle - 90}deg)`,
              }}
            />

            {/* Player dot */}
            <div
              className={`
              w-4 h-4 rounded-full border-2 border-white
              ${player.team === "CT" ? "bg-blue-500" : "bg-orange-500"}
            `}
            />
          </div>
        </div>

        {/* Status bar */}
        <div className="absolute bottom-0 left-0 right-0 bg-black/60 px-2 py-1">
          <div className="flex items-center justify-between text-[10px]">
            <div className="flex items-center gap-2">
              <span
                className={player.isAlive ? "text-green-400" : "text-red-400"}
              >
                {player.hp} HP
              </span>
              <span className="text-blue-400">{player.armor} Armor</span>
            </div>
            <span className="text-gray-400">{player.weapons.active}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
