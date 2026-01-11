import React, { useState, useCallback } from "react";
import { Eye, X } from "lucide-react";
import type { Player } from "../../types/viewer";

interface SightlinesToolProps {
  enabled: boolean;
  onToggle: () => void;
  players: Player[];
  worldToScreen: (x: number, y: number) => { x: number; y: number };
}

// Simple 2D raycast for visualization (no actual obstacle detection)
export const SightlinesTool: React.FC<SightlinesToolProps> = ({
  enabled,
  onToggle,
  players,
  worldToScreen,
}) => {
  const [selectedPlayerId, setSelectedPlayerId] = useState<string | null>(null);
  const [fovAngle] = useState(106); // CS2 default FOV

  const selectedPlayer = players.find(
    (p) => p.steamId === selectedPlayerId && p.isAlive
  );

  const calculateFovCone = useCallback(
    (player: Player) => {
      const pos = worldToScreen(player.position.x, player.position.y);
      const viewAngleRad = ((player.viewAngle || 0) * Math.PI) / 180;
      const fovRad = (fovAngle * Math.PI) / 180;
      const rayLength = 300; // pixels

      const leftAngle = viewAngleRad - fovRad / 2;
      const rightAngle = viewAngleRad + fovRad / 2;

      return {
        origin: pos,
        left: {
          x: pos.x + rayLength * Math.cos(leftAngle),
          y: pos.y + rayLength * Math.sin(leftAngle),
        },
        right: {
          x: pos.x + rayLength * Math.cos(rightAngle),
          y: pos.y + rayLength * Math.sin(rightAngle),
        },
        center: {
          x: pos.x + rayLength * Math.cos(viewAngleRad),
          y: pos.y + rayLength * Math.sin(viewAngleRad),
        },
      };
    },
    [worldToScreen, fovAngle]
  );

  // Check if enemy is in FOV
  const isInSightline = useCallback(
    (viewer: Player, target: Player) => {
      if (viewer.team === target.team) return false;
      if (!target.isAlive) return false;

      const viewerPos = viewer.position;
      const targetPos = target.position;

      const dx = targetPos.x - viewerPos.x;
      const dy = targetPos.y - viewerPos.y;
      const angleToTarget = (Math.atan2(dy, dx) * 180) / Math.PI;

      const viewAngle = viewer.viewAngle || 0;
      let angleDiff = angleToTarget - viewAngle;

      // Normalize to -180 to 180
      while (angleDiff > 180) angleDiff -= 360;
      while (angleDiff < -180) angleDiff += 360;

      return Math.abs(angleDiff) <= fovAngle / 2;
    },
    [fovAngle]
  );

  return (
    <>
      {/* Toggle Button */}
      <button
        onClick={onToggle}
        className={`absolute top-4 right-56 z-20 p-2 rounded-lg transition-colors ${
          enabled
            ? "bg-cyan-600 text-white"
            : "bg-gray-800/80 text-gray-400 hover:bg-gray-700"
        }`}
        title="Sightlines Tool"
      >
        <Eye size={16} />
      </button>

      {/* Sightlines Overlay */}
      {enabled && (
        <div className="absolute inset-0 z-15 pointer-events-none">
          {/* Player Selection */}
          <div className="absolute top-4 right-68 z-20 bg-gray-900/95 backdrop-blur-sm border border-gray-700 rounded-lg p-2 pointer-events-auto">
            <div className="text-xs text-gray-400 mb-1">Select Player:</div>
            <div className="flex flex-wrap gap-1">
              {players
                .filter((p) => p.isAlive)
                .map((p) => (
                  <button
                    key={p.steamId}
                    onClick={() => setSelectedPlayerId(p.steamId)}
                    className={`w-6 h-6 rounded text-[10px] font-bold ${
                      selectedPlayerId === p.steamId
                        ? "bg-cyan-500 text-white"
                        : p.team === "CT"
                        ? "bg-blue-900/50 text-blue-400 hover:bg-blue-800"
                        : "bg-orange-900/50 text-orange-400 hover:bg-orange-800"
                    }`}
                    title={p.name}
                  >
                    {p.name.charAt(0)}
                  </button>
                ))}
              {selectedPlayerId && (
                <button
                  onClick={() => setSelectedPlayerId(null)}
                  className="p-1 text-gray-400 hover:text-white"
                >
                  <X size={12} />
                </button>
              )}
            </div>
          </div>

          {/* FOV Cone Visualization */}
          {selectedPlayer && (
            <svg className="absolute inset-0">
              {(() => {
                const cone = calculateFovCone(selectedPlayer);
                return (
                  <>
                    {/* FOV cone polygon */}
                    <polygon
                      points={`${cone.origin.x},${cone.origin.y} ${cone.left.x},${cone.left.y} ${cone.right.x},${cone.right.y}`}
                      fill="rgba(6, 182, 212, 0.15)"
                      stroke="rgba(6, 182, 212, 0.5)"
                      strokeWidth="1"
                    />

                    {/* Center line */}
                    <line
                      x1={cone.origin.x}
                      y1={cone.origin.y}
                      x2={cone.center.x}
                      y2={cone.center.y}
                      stroke="rgba(6, 182, 212, 0.8)"
                      strokeWidth="2"
                      strokeDasharray="5,5"
                    />

                    {/* Lines to visible enemies */}
                    {players
                      .filter((p) => isInSightline(selectedPlayer, p))
                      .map((enemy) => {
                        const enemyPos = worldToScreen(
                          enemy.position.x,
                          enemy.position.y
                        );
                        return (
                          <line
                            key={enemy.steamId}
                            x1={cone.origin.x}
                            y1={cone.origin.y}
                            x2={enemyPos.x}
                            y2={enemyPos.y}
                            stroke="#ef4444"
                            strokeWidth="2"
                          />
                        );
                      })}
                  </>
                );
              })()}
            </svg>
          )}

          {/* Visible enemies list */}
          {selectedPlayer && (
            <div className="absolute bottom-24 left-1/2 -translate-x-1/2 bg-gray-900/95 backdrop-blur-sm border border-gray-700 rounded-lg px-3 py-2">
              <div className="text-xs text-gray-400 mb-1">
                {selectedPlayer.name} can see:
              </div>
              <div className="flex gap-2">
                {players
                  .filter((p) => isInSightline(selectedPlayer, p))
                  .map((enemy) => (
                    <span
                      key={enemy.steamId}
                      className="text-sm font-medium text-red-400"
                    >
                      {enemy.name}
                    </span>
                  ))}
                {players.filter((p) => isInSightline(selectedPlayer, p))
                  .length === 0 && (
                  <span className="text-sm text-gray-500">
                    No enemies in FOV
                  </span>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </>
  );
};
