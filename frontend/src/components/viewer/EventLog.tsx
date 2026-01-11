import React, { useState } from "react";
import type { Kill } from "./KillFeed";

interface GameEvent {
  id: string;
  tick: number;
  type:
    | "kill"
    | "bomb_plant"
    | "bomb_defuse"
    | "bomb_explode"
    | "round_start"
    | "round_end"
    | "grenade";
  description: string;
  team?: "CT" | "T";
}

interface EventLogProps {
  events: GameEvent[];
  kills: Kill[];
  currentTick: number;
  onEventClick: (tick: number) => void;
}

const EVENT_ICONS: Record<GameEvent["type"], string> = {
  kill: "💀",
  bomb_plant: "🔴",
  bomb_defuse: "🔵",
  bomb_explode: "💥",
  round_start: "🏁",
  round_end: "🏆",
  grenade: "💣",
};

export const EventLog: React.FC<EventLogProps> = ({
  events,
  kills,
  currentTick,
  onEventClick,
}) => {
  const [filter, setFilter] = useState<GameEvent["type"] | "all">("all");

  // Convert kills to events format
  const killEvents: GameEvent[] = kills.map((kill) => ({
    id: kill.id,
    tick: kill.tick,
    type: "kill" as const,
    description: `${kill.killerName} killed ${kill.victimName}`,
    team: kill.killerTeam,
  }));

  // Combine and sort all events
  const allEvents = [...events, ...killEvents].sort((a, b) => b.tick - a.tick);

  const filteredEvents =
    filter === "all" ? allEvents : allEvents.filter((e) => e.type === filter);

  const formatTick = (tick: number) => {
    const seconds = Math.floor(tick / 64);
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, "0")}`;
  };

  return (
    <div className="bg-gray-900 border-l border-gray-700 flex flex-col h-full">
      {/* Header */}
      <div className="p-3 border-b border-gray-700">
        <h3 className="text-sm font-bold text-gray-300 mb-2">Event Log</h3>

        {/* Filter buttons */}
        <div className="flex flex-wrap gap-1">
          {(["all", "kill", "bomb_plant", "bomb_defuse"] as const).map(
            (type) => (
              <button
                key={type}
                onClick={() => setFilter(type)}
                className={`px-2 py-0.5 text-xs rounded transition-colors ${
                  filter === type
                    ? "bg-blue-600 text-white"
                    : "bg-gray-700 text-gray-400 hover:bg-gray-600"
                }`}
              >
                {type === "all" ? "All" : EVENT_ICONS[type]}
              </button>
            )
          )}
        </div>
      </div>

      {/* Event list */}
      <div className="flex-1 overflow-y-auto">
        {filteredEvents.slice(0, 50).map((event) => {
          const isActive = Math.abs(event.tick - currentTick) < 64;

          return (
            <button
              key={event.id}
              onClick={() => onEventClick(event.tick)}
              className={`w-full text-left px-3 py-2 border-b border-gray-800 hover:bg-gray-800 transition-colors ${
                isActive ? "bg-gray-800" : ""
              }`}
            >
              <div className="flex items-center gap-2">
                <span className="text-sm">{EVENT_ICONS[event.type]}</span>
                <span className="text-xs font-mono text-gray-500">
                  {formatTick(event.tick)}
                </span>
              </div>
              <p
                className={`text-xs mt-0.5 ${
                  event.team === "CT"
                    ? "text-blue-400"
                    : event.team === "T"
                    ? "text-orange-400"
                    : "text-gray-400"
                }`}
              >
                {event.description}
              </p>
            </button>
          );
        })}

        {filteredEvents.length === 0 && (
          <div className="p-4 text-center text-gray-500 text-sm">No events</div>
        )}
      </div>
    </div>
  );
};

export type { GameEvent };
