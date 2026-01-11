import React from "react";
import { Eye, User, Users, Maximize, PictureInPicture2 } from "lucide-react";
import type { Player } from "../../types/viewer";

export type CameraMode =
  | "free"
  | "follow"
  | "firstPerson"
  | "splitScreen"
  | "pip";

interface CameraModeSelectorProps {
  mode: CameraMode;
  onModeChange: (mode: CameraMode) => void;
  followPlayerId: string | null;
  onFollowPlayerChange: (playerId: string | null) => void;
  players: Player[];
  onPipPlayerChange?: (playerId: string | null) => void;
}

const MODE_CONFIG: Array<{
  id: CameraMode;
  icon: React.ReactNode;
  label: string;
}> = [
  { id: "free", icon: <Maximize size={14} />, label: "Free" },
  { id: "follow", icon: <User size={14} />, label: "Follow" },
  { id: "firstPerson", icon: <Eye size={14} />, label: "POV" },
  { id: "splitScreen", icon: <Users size={14} />, label: "Split" },
  { id: "pip", icon: <PictureInPicture2 size={14} />, label: "PiP" },
];

export const CameraModeSelector: React.FC<CameraModeSelectorProps> = ({
  mode,
  onModeChange,
  followPlayerId,
  onFollowPlayerChange,
  players,
}) => {
  const alivePlayers = players.filter((p) => p.isAlive);
  const ctPlayers = alivePlayers.filter((p) => p.team === "CT");
  const tPlayers = alivePlayers.filter((p) => p.team === "T");

  return (
    <div className="absolute bottom-20 left-1/2 -translate-x-1/2 z-20">
      <div className="bg-gray-900/90 backdrop-blur-sm border border-gray-700 rounded-lg p-2 flex flex-col gap-2">
        {/* Mode buttons */}
        <div className="flex gap-1">
          {MODE_CONFIG.map((m) => (
            <button
              key={m.id}
              onClick={() => onModeChange(m.id)}
              className={`flex items-center gap-1 px-3 py-1.5 text-xs rounded transition-colors ${
                mode === m.id
                  ? "bg-blue-600 text-white"
                  : "bg-gray-700 text-gray-400 hover:bg-gray-600"
              }`}
              title={m.label}
            >
              {m.icon}
              <span>{m.label}</span>
            </button>
          ))}
        </div>

        {/* Player selector for follow mode */}
        {(mode === "follow" || mode === "firstPerson") && (
          <div className="flex gap-2">
            {/* CT Players */}
            <div className="flex gap-0.5">
              {ctPlayers.map((p) => (
                <button
                  key={p.steamId}
                  onClick={() => onFollowPlayerChange(p.steamId)}
                  className={`w-6 h-6 rounded text-[10px] font-bold transition-colors ${
                    followPlayerId === p.steamId
                      ? "bg-blue-500 text-white"
                      : "bg-blue-900/50 text-blue-400 hover:bg-blue-800"
                  }`}
                  title={p.name}
                >
                  {p.name.charAt(0)}
                </button>
              ))}
            </div>

            <div className="w-px bg-gray-600" />

            {/* T Players */}
            <div className="flex gap-0.5">
              {tPlayers.map((p) => (
                <button
                  key={p.steamId}
                  onClick={() => onFollowPlayerChange(p.steamId)}
                  className={`w-6 h-6 rounded text-[10px] font-bold transition-colors ${
                    followPlayerId === p.steamId
                      ? "bg-orange-500 text-white"
                      : "bg-orange-900/50 text-orange-400 hover:bg-orange-800"
                  }`}
                  title={p.name}
                >
                  {p.name.charAt(0)}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
