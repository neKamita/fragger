import React, { useState } from "react";
import { TriangleRight, X } from "lucide-react";

interface AngleToolProps {
  enabled: boolean;
  onToggle: () => void;
}

interface Point {
  x: number;
  y: number;
}

export const AngleTool: React.FC<AngleToolProps> = ({ enabled, onToggle }) => {
  const [points, setPoints] = useState<Point[]>([]);

  const handleClick = (e: React.MouseEvent) => {
    if (!enabled) return;

    const rect = (e.target as HTMLElement).getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    if (points.length < 3) {
      setPoints([...points, { x, y }]);
    } else {
      // Reset and start new
      setPoints([{ x, y }]);
    }
  };

  const calculateAngle = () => {
    if (points.length !== 3) return 0;

    const [p1, vertex, p2] = points;

    // Vectors from vertex to p1 and p2
    const v1 = { x: p1.x - vertex.x, y: p1.y - vertex.y };
    const v2 = { x: p2.x - vertex.x, y: p2.y - vertex.y };

    // Dot product and magnitudes
    const dot = v1.x * v2.x + v1.y * v2.y;
    const mag1 = Math.sqrt(v1.x ** 2 + v1.y ** 2);
    const mag2 = Math.sqrt(v2.x ** 2 + v2.y ** 2);

    // Angle in radians, then degrees
    const angleRad = Math.acos(dot / (mag1 * mag2));
    return (angleRad * 180) / Math.PI;
  };

  const angle = calculateAngle();

  return (
    <>
      {/* Toggle Button */}
      <button
        onClick={onToggle}
        className={`absolute top-4 right-44 z-20 p-2 rounded-lg transition-colors ${
          enabled
            ? "bg-purple-600 text-white"
            : "bg-gray-800/80 text-gray-400 hover:bg-gray-700"
        }`}
        title="Angle Tool"
      >
        <TriangleRight size={16} />
      </button>

      {/* Angle Overlay */}
      {enabled && (
        <div
          className="absolute inset-0 z-15 cursor-crosshair"
          onClick={handleClick}
        >
          <svg className="absolute inset-0 pointer-events-none">
            {/* Lines from vertex to points */}
            {points.length >= 2 && (
              <line
                x1={points[0].x}
                y1={points[0].y}
                x2={points[1].x}
                y2={points[1].y}
                stroke="#a855f7"
                strokeWidth="2"
              />
            )}
            {points.length === 3 && (
              <>
                <line
                  x1={points[1].x}
                  y1={points[1].y}
                  x2={points[2].x}
                  y2={points[2].y}
                  stroke="#a855f7"
                  strokeWidth="2"
                />
                {/* Arc at vertex */}
                <path
                  d={`M ${points[1].x + 20} ${points[1].y} A 20 20 0 0 1 ${
                    points[1].x +
                    20 *
                      Math.cos(
                        Math.atan2(
                          points[2].y - points[1].y,
                          points[2].x - points[1].x
                        )
                      )
                  } ${
                    points[1].y +
                    20 *
                      Math.sin(
                        Math.atan2(
                          points[2].y - points[1].y,
                          points[2].x - points[1].x
                        )
                      )
                  }`}
                  fill="none"
                  stroke="#a855f7"
                  strokeWidth="2"
                />
              </>
            )}

            {/* Point markers */}
            {points.map((p, i) => (
              <circle
                key={i}
                cx={p.x}
                cy={p.y}
                r="5"
                fill={i === 1 ? "#a855f7" : "#9333ea"}
              />
            ))}
          </svg>

          {/* Angle Display */}
          {points.length === 3 && (
            <div
              className="absolute bg-gray-900/95 backdrop-blur-sm border border-purple-500 rounded-lg px-3 py-2 pointer-events-none"
              style={{
                left: points[1].x + 30,
                top: points[1].y - 20,
              }}
            >
              <div className="flex items-center gap-2">
                <span className="text-2xl font-bold text-purple-400">
                  {angle.toFixed(1)}°
                </span>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setPoints([]);
                  }}
                  className="p-0.5 text-gray-400 hover:text-white pointer-events-auto"
                >
                  <X size={12} />
                </button>
              </div>
            </div>
          )}

          {/* Instructions */}
          <div className="absolute bottom-24 left-1/2 -translate-x-1/2 bg-gray-900/90 px-3 py-1.5 rounded text-xs text-gray-300">
            {points.length === 0 && "Click first point"}
            {points.length === 1 && "Click vertex (angle point)"}
            {points.length === 2 && "Click third point"}
          </div>
        </div>
      )}
    </>
  );
};
