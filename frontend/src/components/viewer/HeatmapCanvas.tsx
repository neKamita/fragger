import React, { useRef, useEffect, useState } from "react";
import {
  generateHeatmapGrid,
  normalizeGrid,
  renderHeatmapToCanvas,
  worldToHeatmap,
  type HeatmapPoint,
  DEFAULT_GRADIENT,
} from "../../utils/heatmapGenerator";
import { getMapConfig } from "../../utils/mapConfigs";

export type HeatmapType = "kills" | "deaths" | "positions" | "utility";

interface HeatmapCanvasProps {
  mapName: string;
  points: HeatmapPoint[];
  type: HeatmapType;
  opacity?: number;
  blurRadius?: number;
  visible?: boolean;
}

const GRID_SIZE = 256; // Resolution of heatmap grid

export const HeatmapCanvas: React.FC<HeatmapCanvasProps> = ({
  mapName,
  points,
  type: _type,
  opacity = 0.6,
  blurRadius = 15,
  visible = true,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });

  // Get parent dimensions
  useEffect(() => {1
    const updateDimensions = () => {
      const canvas = canvasRef.current;
      if (canvas?.parentElement) {
        setDimensions({
          width: canvas.parentElement.clientWidth,
          height: canvas.parentElement.clientHeight,
        });
      }
    };

    updateDimensions();
    window.addEventListener("resize", updateDimensions);
    return () => window.removeEventListener("resize", updateDimensions);
  }, []);

  // Render heatmap
  useEffect(() => {
    if (!visible || points.length === 0) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const mapConfig = getMapConfig(mapName);
    if (!mapConfig) return;

    // Convert world coordinates to grid coordinates
    const gridPoints: HeatmapPoint[] = points.map((p) => {
      const gridPos = worldToHeatmap(
        p.x,
        p.y,
        mapConfig.posX,
        mapConfig.posY,
        mapConfig.scale,
        GRID_SIZE,
        GRID_SIZE
      );
      return { ...gridPos, weight: p.weight };
    });

    // Generate heatmap
    const grid = generateHeatmapGrid(gridPoints, {
      width: GRID_SIZE,
      height: GRID_SIZE,
      radius: blurRadius,
    });

    const normalizedGrid = normalizeGrid(grid);

    // Render to offscreen canvas at grid resolution
    const offscreen = document.createElement("canvas");
    offscreen.width = GRID_SIZE;
    offscreen.height = GRID_SIZE;
    const offCtx = offscreen.getContext("2d");
    if (!offCtx) return;

    renderHeatmapToCanvas(
      offCtx,
      normalizedGrid,
      GRID_SIZE,
      GRID_SIZE,
      DEFAULT_GRADIENT
    );

    // Scale to display canvas
    canvas.width = dimensions.width;
    canvas.height = dimensions.height;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.globalAlpha = opacity;
    ctx.drawImage(offscreen, 0, 0, canvas.width, canvas.height);
  }, [mapName, points, blurRadius, opacity, visible, dimensions]);

  if (!visible) return null;

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 pointer-events-none"
      style={{
        width: "100%",
        height: "100%",
        mixBlendMode: "screen",
      }}
    />
  );
};
