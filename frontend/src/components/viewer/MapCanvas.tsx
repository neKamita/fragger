import React, { useRef, useEffect, useState } from "react";
import type { Player } from "../../types/viewer";
import {
  getMapConfig,
  getScaledCoordinateX,
  getScaledCoordinateY,
  getMapRadarPath,
} from "../../utils/mapConfigs";

interface MapCanvasProps {
  mapName: string;
  players: Player[];
  showRadar?: boolean;
}

export const MapCanvas: React.FC<MapCanvasProps> = ({ mapName, players }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [mapSize, setMapSize] = useState({ width: 0, height: 0 });
  const containerRef = useRef<HTMLDivElement>(null);
  const [mapImage, setMapImage] = useState<HTMLImageElement | null>(null);

  // Load map config dynamically
  const config = getMapConfig(mapName);

  // Load map image
  useEffect(() => {
    const img = new Image();
    img.src = getMapRadarPath(mapName);
    img.onload = () => setMapImage(img);
    img.onerror = () => console.warn(`Failed to load map: ${mapName}`);
  }, [mapName]);

  useEffect(() => {
    const handleResize = () => {
      if (containerRef.current) {
        setMapSize({
          width: containerRef.current.clientWidth,
          height: containerRef.current.clientHeight,
        });
      }
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw map image if loaded
    if (mapImage) {
      ctx.drawImage(mapImage, 0, 0, canvas.width, canvas.height);
    }

    // Scale factor for canvas
    const scaleFactor = Math.min(
      canvas.width / config.radarSize,
      canvas.height / config.radarSize
    );

    // Helper: World to Screen Coordinates using mapConfigs
    const worldToScreen = (wx: number, wy: number) => {
      const scaledX =
        getScaledCoordinateX(config, config.radarSize, wx) * scaleFactor;
      const scaledY =
        getScaledCoordinateY(config, config.radarSize, wy) * scaleFactor;
      return {
        x: scaledX,
        y: scaledY,
        radius: 8 * scaleFactor,
      };
    };

    // Draw Players
    players.forEach((player) => {
      if (!player.isAlive) return;

      const { x, y, radius } = worldToScreen(
        player.position.x,
        player.position.y
      );

      // Player circle
      ctx.beginPath();
      ctx.arc(x, y, Math.max(radius, 3), 0, 2 * Math.PI);
      ctx.fillStyle = player.team === "CT" ? "#5d79ae" : "#de9b35";
      ctx.fill();
      ctx.strokeStyle = "#fff";
      ctx.lineWidth = 1;
      ctx.stroke();

      // View direction (FOV cone)
      const viewAngleRad = (player.viewAngle - 90) * (Math.PI / 180); // Adjust for canvas coordinate system if needed
      const viewLen = radius * 3;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(
        x + viewLen * Math.cos(viewAngleRad),
        y + viewLen * Math.sin(viewAngleRad)
      );
      ctx.strokeStyle = "rgba(255, 255, 255, 0.5)";
      ctx.stroke();
    });
  }, [players, mapSize, config, mapName]);

  return (
    <div
      ref={containerRef}
      className="w-full h-full relative bg-gray-900 overflow-hidden flex items-center justify-center"
    >
      <canvas
        ref={canvasRef}
        width={mapSize.width}
        height={mapSize.height}
        className="block"
      />
      {/* Fallback msg if map not loaded */}
      <div className="absolute top-2 left-2 text-xs text-white opacity-50 pointer-events-none">
        Map: {mapName} | Players: {players.filter((p) => p.isAlive).length}
      </div>
    </div>
  );
};
