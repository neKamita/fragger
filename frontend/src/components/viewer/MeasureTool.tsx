import React, { useState } from "react";
import { Ruler, X } from "lucide-react";

interface MeasureToolProps {
  enabled: boolean;
  onToggle: () => void;
  mapScale: number; // pixels per game unit
}

interface Point {
  x: number;
  y: number;
}

// CS2 movement speeds (units/second) - from game data
const MOVEMENT_SPEEDS = {
  knife: 250, // Running with knife
  pistol: 240, // Running with pistol
  rifle: 220, // Running with rifle (AK/M4)
  walk: 135, // Walking (shift)
  crouch: 68, // Crouching
};

export const MeasureTool: React.FC<MeasureToolProps> = ({
  enabled,
  onToggle,
  mapScale,
}) => {
  const [startPoint, setStartPoint] = useState<Point | null>(null);
  const [endPoint, setEndPoint] = useState<Point | null>(null);
  const [isPlacing, setIsPlacing] = useState(false);

  const handleClick = (e: React.MouseEvent) => {
    if (!enabled) return;

    const rect = (e.target as HTMLElement).getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    if (!isPlacing) {
      setStartPoint({ x, y });
      setEndPoint(null);
      setIsPlacing(true);
    } else {
      setEndPoint({ x, y });
      setIsPlacing(false);
    }
  };

  const getDistance = () => {
    if (!startPoint || !endPoint) return 0;
    const pixelDist = Math.sqrt(
      Math.pow(endPoint.x - startPoint.x, 2) +
        Math.pow(endPoint.y - startPoint.y, 2)
    );
    return pixelDist / mapScale; // Convert to game units
  };

  const getTravelTime = (speed: number) => {
    const dist = getDistance();
    return dist / speed;
  };

  const distance = getDistance();

  return (
    <>
      {/* Toggle Button */}
      <button
        onClick={onToggle}
        className={`absolute top-4 right-32 z-20 p-2 rounded-lg transition-colors ${
          enabled
            ? "bg-blue-600 text-white"
            : "bg-gray-800/80 text-gray-400 hover:bg-gray-700"
        }`}
        title="Measure Tool"
      >
        <Ruler size={16} />
      </button>

      {/* Measurement Overlay */}
      {enabled && (
        <div
          className="absolute inset-0 z-15 cursor-crosshair"
          onClick={handleClick}
        >
          {/* Line */}
          {startPoint && endPoint && (
            <svg className="absolute inset-0 pointer-events-none">
              <line
                x1={startPoint.x}
                y1={startPoint.y}
                x2={endPoint.x}
                y2={endPoint.y}
                stroke="#22c55e"
                strokeWidth="2"
                strokeDasharray="5,5"
              />
              <circle
                cx={startPoint.x}
                cy={startPoint.y}
                r="5"
                fill="#22c55e"
              />
              <circle cx={endPoint.x} cy={endPoint.y} r="5" fill="#22c55e" />
            </svg>
          )}

          {/* Start point indicator */}
          {startPoint && !endPoint && (
            <svg className="absolute inset-0 pointer-events-none">
              <circle
                cx={startPoint.x}
                cy={startPoint.y}
                r="5"
                fill="#22c55e"
              />
            </svg>
          )}

          {/* Results Panel */}
          {startPoint && endPoint && distance > 0 && (
            <div className="absolute bottom-24 left-1/2 -translate-x-1/2 bg-gray-900/95 backdrop-blur-sm border border-gray-700 rounded-lg p-3 min-w-[200px]">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-white">Distance</span>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setStartPoint(null);
                    setEndPoint(null);
                  }}
                  className="p-0.5 text-gray-400 hover:text-white"
                >
                  <X size={12} />
                </button>
              </div>

              <div className="text-2xl font-bold text-green-400 mb-3">
                {distance.toFixed(0)} units
              </div>

              <div className="space-y-1 text-xs">
                {Object.entries(MOVEMENT_SPEEDS).map(([name, speed]) => (
                  <div
                    key={name}
                    className="flex justify-between text-gray-400"
                  >
                    <span className="capitalize">{name}</span>
                    <span>{getTravelTime(speed).toFixed(2)}s</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Instructions */}
          {!startPoint && (
            <div className="absolute bottom-24 left-1/2 -translate-x-1/2 bg-gray-900/90 px-3 py-1.5 rounded text-xs text-gray-300">
              Click to set first point
            </div>
          )}
          {startPoint && !endPoint && (
            <div className="absolute bottom-24 left-1/2 -translate-x-1/2 bg-gray-900/90 px-3 py-1.5 rounded text-xs text-gray-300">
              Click to set second point
            </div>
          )}
        </div>
      )}
    </>
  );
};
