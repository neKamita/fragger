import React from "react";
import type { HeatmapType } from "./HeatmapCanvas";
import { Flame, Skull, MapPin, Target } from "lucide-react";

interface HeatmapControlsProps {
  visible: boolean;
  onVisibleChange: (visible: boolean) => void;
  type: HeatmapType;
  onTypeChange: (type: HeatmapType) => void;
  side: "all" | "ct" | "t";
  onSideChange: (side: "all" | "ct" | "t") => void;
  opacity: number;
  onOpacityChange: (opacity: number) => void;
}

const HEATMAP_TYPES: Array<{
  id: HeatmapType;
  label: string;
  icon: React.ReactNode;
}> = [
  { id: "kills", label: "Kills", icon: <Skull size={14} /> },
  { id: "deaths", label: "Deaths", icon: <Target size={14} /> },
  { id: "positions", label: "Positions", icon: <MapPin size={14} /> },
  { id: "utility", label: "Utility", icon: <Flame size={14} /> },
];

export const HeatmapControls: React.FC<HeatmapControlsProps> = ({
  visible,
  onVisibleChange,
  type,
  onTypeChange,
  side,
  onSideChange,
  opacity,
  onOpacityChange,
}) => {
  return (
    <div className="absolute top-4 right-4 z-20">
      <div className="bg-gray-900/95 backdrop-blur-sm border border-gray-700 rounded-lg p-3 min-w-[200px]">
        {/* Header */}
        <div className="flex items-center justify-between mb-3">
          <span className="text-sm font-medium text-white">Heatmap</span>
          <button
            onClick={() => onVisibleChange(!visible)}
            className={`px-2 py-1 text-xs rounded transition-colors ${
              visible ? "bg-blue-600 text-white" : "bg-gray-700 text-gray-400"
            }`}
          >
            {visible ? "ON" : "OFF"}
          </button>
        </div>

        {visible && (
          <>
            {/* Type selector */}
            <div className="mb-3">
              <span className="text-[10px] text-gray-500 uppercase tracking-wider">
                Type
              </span>
              <div className="flex gap-1 mt-1">
                {HEATMAP_TYPES.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => onTypeChange(t.id)}
                    className={`flex items-center gap-1 px-2 py-1 text-xs rounded transition-colors ${
                      type === t.id
                        ? "bg-blue-600 text-white"
                        : "bg-gray-700 text-gray-400 hover:bg-gray-600"
                    }`}
                    title={t.label}
                  >
                    {t.icon}
                  </button>
                ))}
              </div>
            </div>

            {/* Side filter */}
            <div className="mb-3">
              <span className="text-[10px] text-gray-500 uppercase tracking-wider">
                Side
              </span>
              <div className="flex gap-1 mt-1">
                {(["all", "ct", "t"] as const).map((s) => (
                  <button
                    key={s}
                    onClick={() => onSideChange(s)}
                    className={`px-2 py-1 text-xs rounded transition-colors ${
                      side === s
                        ? s === "ct"
                          ? "bg-blue-600 text-white"
                          : s === "t"
                          ? "bg-orange-600 text-white"
                          : "bg-gray-600 text-white"
                        : "bg-gray-700 text-gray-400 hover:bg-gray-600"
                    }`}
                  >
                    {s.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>

            {/* Opacity slider */}
            <div>
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-gray-500 uppercase tracking-wider">
                  Opacity
                </span>
                <span className="text-[10px] text-gray-400">
                  {Math.round(opacity * 100)}%
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={opacity * 100}
                onChange={(e) => onOpacityChange(Number(e.target.value) / 100)}
                className="w-full h-1 bg-gray-700 rounded-lg appearance-none cursor-pointer mt-1"
              />
            </div>
          </>
        )}
      </div>
    </div>
  );
};
