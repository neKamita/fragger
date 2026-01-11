import React, { useState, useEffect } from "react";
import { getWeaponIconPath } from "../../utils/weapons";

interface Kill {
  id: string;
  tick: number;
  killerName: string;
  killerTeam: "CT" | "T";
  victimName: string;
  victimTeam: "CT" | "T";
  weapon: string;
  isHeadshot: boolean;
  isWallbang: boolean;
  isThroughSmoke: boolean;
  isNoScope: boolean;
}

interface KillFeedProps {
  kills: Kill[];
  maxVisible?: number;
  fadeOutDelay?: number;
}

// Component for rendering weapon icon
const WeaponIcon: React.FC<{ weapon: string; className?: string }> = ({
  weapon,
  className = "",
}) => {
  const iconPath = getWeaponIconPath(weapon);

  return (
    <img
      src={iconPath}
      alt={weapon}
      className={`h-5 w-auto filter brightness-0 invert ${className}`}
      onError={(e) => {
        // Fallback to a default icon if loading fails
        e.currentTarget.style.display = "none";
      }}
    />
  );
};

export const KillFeed: React.FC<KillFeedProps> = ({
  kills,
  maxVisible = 5,
  fadeOutDelay = 5000,
}) => {
  const [visibleKills, setVisibleKills] = useState<
    (Kill & { opacity: number })[]
  >([]);

  useEffect(() => {
    const newKills = kills.slice(-maxVisible).map((k) => ({
      ...k,
      opacity: 1,
    }));
    setVisibleKills(newKills);
  }, [kills, maxVisible]);

  useEffect(() => {
    const interval = setInterval(() => {
      setVisibleKills((prev) =>
        prev
          .map((k) => ({
            ...k,
            opacity: Math.max(0, k.opacity - 0.1),
          }))
          .filter((k) => k.opacity > 0)
      );
    }, fadeOutDelay / 10);

    return () => clearInterval(interval);
  }, [fadeOutDelay]);

  return (
    <div className="absolute top-4 right-4 flex flex-col gap-1 pointer-events-none z-10">
      {visibleKills.map((kill) => (
        <div
          key={kill.id}
          className="flex items-center gap-2 bg-black/80 rounded px-3 py-1.5 backdrop-blur-sm transition-opacity duration-300 border border-gray-700/50"
          style={{ opacity: kill.opacity }}
        >
          {/* Killer */}
          <span
            className={`text-sm font-semibold ${
              kill.killerTeam === "CT" ? "text-blue-400" : "text-orange-400"
            }`}
          >
            {kill.killerName}
          </span>

          {/* Kill Modifiers */}
          <div className="flex items-center gap-0.5 text-[10px] font-bold">
            {kill.isHeadshot && (
              <span className="bg-yellow-500/20 text-yellow-400 px-1 rounded">
                HS
              </span>
            )}
            {kill.isWallbang && (
              <span className="bg-gray-500/20 text-gray-300 px-1 rounded">
                WB
              </span>
            )}
            {kill.isThroughSmoke && (
              <span className="bg-gray-400/20 text-gray-200 px-1 rounded">
                💨
              </span>
            )}
            {kill.isNoScope && (
              <span className="bg-purple-500/20 text-purple-400 px-1 rounded">
                NS
              </span>
            )}
          </div>

          {/* Weapon Icon */}
          <div className="flex items-center justify-center w-12">
            <WeaponIcon weapon={kill.weapon} />
          </div>

          {/* Victim */}
          <span
            className={`text-sm font-semibold ${
              kill.victimTeam === "CT" ? "text-blue-400" : "text-orange-400"
            }`}
          >
            {kill.victimName}
          </span>
        </div>
      ))}
    </div>
  );
};

export type { Kill };
