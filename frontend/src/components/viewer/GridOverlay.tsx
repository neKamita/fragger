import React from "react";

interface GridOverlayProps {
  enabled: boolean;
  mapWidth: number;
  mapHeight: number;
  gridSize?: number; // Grid cell size in pixels
  showLabels?: boolean;
}

export const GridOverlay: React.FC<GridOverlayProps> = ({
  enabled,
  mapWidth,
  mapHeight,
  gridSize = 64,
  showLabels = true,
}) => {
  if (!enabled) return null;

  const cols = Math.ceil(mapWidth / gridSize);
  const rows = Math.ceil(mapHeight / gridSize);

  // Generate column letters (A, B, C, ...)
  const getColLabel = (index: number) => {
    return String.fromCharCode(65 + (index % 26));
  };

  return (
    <svg className="absolute inset-0 pointer-events-none z-5">
      {/* Vertical lines */}
      {Array.from({ length: cols + 1 }).map((_, i) => (
        <line
          key={`v-${i}`}
          x1={i * gridSize}
          y1={0}
          x2={i * gridSize}
          y2={mapHeight}
          stroke="rgba(255, 255, 255, 0.1)"
          strokeWidth="1"
        />
      ))}

      {/* Horizontal lines */}
      {Array.from({ length: rows + 1 }).map((_, i) => (
        <line
          key={`h-${i}`}
          x1={0}
          y1={i * gridSize}
          x2={mapWidth}
          y2={i * gridSize}
          stroke="rgba(255, 255, 255, 0.1)"
          strokeWidth="1"
        />
      ))}

      {/* Grid labels */}
      {showLabels &&
        Array.from({ length: cols }).map((_, col) =>
          Array.from({ length: rows }).map((_, row) => (
            <text
              key={`label-${col}-${row}`}
              x={col * gridSize + gridSize / 2}
              y={row * gridSize + gridSize / 2 + 4}
              textAnchor="middle"
              className="text-[8px]"
              fill="rgba(255, 255, 255, 0.15)"
            >
              {getColLabel(col)}
              {row + 1}
            </text>
          ))
        )}
    </svg>
  );
};
