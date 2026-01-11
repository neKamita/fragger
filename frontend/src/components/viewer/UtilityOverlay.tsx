import React from "react";
import type { GrenadeEvent } from "../../types/events";
import { getUtilityRadius } from "../../types/events";

interface UtilityOverlayProps {
  grenades: GrenadeEvent[];
  currentTick: number;
  worldToScreen: (x: number, y: number) => { x: number; y: number };
  scale: number;
}

const GRENADE_COLORS: Record<GrenadeEvent["type"], string> = {
  smoke: "rgba(200, 200, 200, 0.4)",
  flash: "rgba(255, 255, 200, 0.6)",
  molotov: "rgba(255, 100, 0, 0.4)",
  incendiary: "rgba(255, 100, 0, 0.4)",
  he: "rgba(255, 50, 50, 0.3)",
  decoy: "rgba(100, 100, 100, 0.3)",
};

export const UtilityOverlay: React.FC<UtilityOverlayProps> = ({
  grenades,
  currentTick,
  worldToScreen,
  scale,
}) => {
  // Filter active grenades
  const activeGrenades = grenades.filter(
    (g) => currentTick >= g.startTick && currentTick <= g.endTick
  );

  const getGrenadeProgress = (grenade: GrenadeEvent): number => {
    const duration = grenade.endTick - grenade.startTick;
    const elapsed = currentTick - grenade.startTick;
    return Math.min(1, elapsed / duration);
  };

  return (
    <>
      {activeGrenades.map((grenade) => {
        const pos = worldToScreen(grenade.endPosition.x, grenade.endPosition.y);
        const radius = getUtilityRadius(grenade.type) * scale * 0.1; // Scaled radius
        const progress = getGrenadeProgress(grenade);
        const opacity =
          grenade.type === "smoke" ? 0.4 + (1 - progress) * 0.3 : 0.5;

        return (
          <div
            key={grenade.id}
            className="absolute pointer-events-none"
            style={{
              left: pos.x - radius,
              top: pos.y - radius,
              width: radius * 2,
              height: radius * 2,
            }}
          >
            {/* Smoke cloud effect */}
            {grenade.type === "smoke" && (
              <div
                className="w-full h-full rounded-full animate-pulse"
                style={{
                  background: `radial-gradient(circle, ${GRENADE_COLORS.smoke} 0%, transparent 70%)`,
                  opacity,
                }}
              />
            )}

            {/* Molotov/Incendiary fire effect */}
            {(grenade.type === "molotov" || grenade.type === "incendiary") && (
              <div
                className="w-full h-full rounded-full"
                style={{
                  background: `radial-gradient(circle, rgba(255, 150, 0, ${opacity}) 0%, rgba(255, 50, 0, ${
                    opacity * 0.5
                  }) 50%, transparent 70%)`,
                  animation: "pulse 0.3s infinite alternate",
                }}
              />
            )}

            {/* HE explosion */}
            {grenade.type === "he" && progress < 0.3 && (
              <div
                className="w-full h-full rounded-full"
                style={{
                  background: `radial-gradient(circle, rgba(255, 200, 50, 0.8) 0%, rgba(255, 100, 0, 0.5) 40%, transparent 70%)`,
                  transform: `scale(${0.5 + progress * 1.5})`,
                  opacity: 1 - progress * 3,
                }}
              />
            )}

            {/* Flash effect */}
            {grenade.type === "flash" && progress < 0.2 && (
              <div
                className="w-full h-full rounded-full"
                style={{
                  background:
                    "radial-gradient(circle, rgba(255, 255, 255, 0.9) 0%, rgba(255, 255, 200, 0.5) 50%, transparent 80%)",
                  transform: `scale(${0.5 + progress * 3})`,
                  opacity: 1 - progress * 5,
                }}
              />
            )}

            {/* Decoy indicator */}
            {grenade.type === "decoy" && (
              <div className="w-full h-full flex items-center justify-center">
                <span className="text-xs">📢</span>
              </div>
            )}

            {/* Trajectory line */}
            {progress < 0.1 && (
              <svg
                className="absolute pointer-events-none"
                style={{
                  left: -500,
                  top: -500,
                  width: 1000,
                  height: 1000,
                  overflow: "visible",
                }}
              >
                <line
                  x1={
                    500 +
                    (grenade.startPosition.x - grenade.endPosition.x) *
                      scale *
                      0.1
                  }
                  y1={
                    500 +
                    (grenade.startPosition.y - grenade.endPosition.y) *
                      scale *
                      0.1
                  }
                  x2={500}
                  y2={500}
                  stroke={grenade.throwerTeam === "CT" ? "#60a5fa" : "#fb923c"}
                  strokeWidth="1"
                  strokeDasharray="4 2"
                  opacity={0.5}
                />
              </svg>
            )}
          </div>
        );
      })}
    </>
  );
};
