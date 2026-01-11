import { useCallback, useEffect, useRef, useState } from "react";
import type { MapConfig } from "../utils/mapConfigs";

interface CanvasSize {
  width: number;
  height: number;
}

interface InteractiveCanvasState {
  scale: number;
  offsetX: number;
  offsetY: number;
  isDragging: boolean;
}

export interface UseInteractiveCanvasResult {
  canvasSize: CanvasSize;
  transform: InteractiveCanvasState;
  setContainerRef: (el: HTMLDivElement | null) => void;
  handleWheel: (e: React.WheelEvent) => void;
  handleMouseDown: (e: React.MouseEvent) => void;
  handleMouseMove: (e: React.MouseEvent) => void;
  handleMouseUp: () => void;
  handleMouseLeave: () => void;
  resetZoom: () => void;
  worldToScreen: (worldX: number, worldY: number) => { x: number; y: number };
  screenToWorld: (screenX: number, screenY: number) => { x: number; y: number };
}

const MIN_SCALE = 0.5;
const MAX_SCALE = 5;

/**
 * Hook for interactive map canvas with zoom and pan capabilities
 * Based on cs-demo-manager's use-interactive-map-canvas.ts
 */
export function useInteractiveCanvas(
  mapConfig: MapConfig
): UseInteractiveCanvasResult {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [canvasSize, setCanvasSize] = useState<CanvasSize>({
    width: 0,
    height: 0,
  });
  const [transform, setTransform] = useState<InteractiveCanvasState>({
    scale: 1,
    offsetX: 0,
    offsetY: 0,
    isDragging: false,
  });

  const dragStart = useRef({ x: 0, y: 0 });

  // Update canvas size on resize
  const updateCanvasSize = useCallback(() => {
    if (containerRef.current) {
      setCanvasSize({
        width: containerRef.current.clientWidth,
        height: containerRef.current.clientHeight,
      });
    }
  }, []);

  const setContainerRef = useCallback(
    (el: HTMLDivElement | null) => {
      containerRef.current = el;
      updateCanvasSize();
    },
    [updateCanvasSize]
  );

  useEffect(() => {
    updateCanvasSize();
    window.addEventListener("resize", updateCanvasSize);
    return () => window.removeEventListener("resize", updateCanvasSize);
  }, [updateCanvasSize]);

  // Zoom with mouse wheel
  const handleWheel = useCallback((e: React.WheelEvent) => {
    e.preventDefault();

    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;

    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    const delta = e.deltaY > 0 ? 0.9 : 1.1;

    setTransform((prev) => {
      const newScale = Math.min(
        MAX_SCALE,
        Math.max(MIN_SCALE, prev.scale * delta)
      );

      // Zoom towards mouse position
      const scaleChange = newScale / prev.scale;
      const newOffsetX = mouseX - (mouseX - prev.offsetX) * scaleChange;
      const newOffsetY = mouseY - (mouseY - prev.offsetY) * scaleChange;

      return {
        ...prev,
        scale: newScale,
        offsetX: newOffsetX,
        offsetY: newOffsetY,
      };
    });
  }, []);

  // Pan with mouse drag
  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if (e.button === 0 || e.button === 1) {
      // Left or middle click
      dragStart.current = { x: e.clientX, y: e.clientY };
      setTransform((prev) => ({ ...prev, isDragging: true }));
    }
  }, []);

  const handleMouseMove = useCallback(
    (e: React.MouseEvent) => {
      if (!transform.isDragging) return;

      const dx = e.clientX - dragStart.current.x;
      const dy = e.clientY - dragStart.current.y;
      dragStart.current = { x: e.clientX, y: e.clientY };

      setTransform((prev) => ({
        ...prev,
        offsetX: prev.offsetX + dx,
        offsetY: prev.offsetY + dy,
      }));
    },
    [transform.isDragging]
  );

  const handleMouseUp = useCallback(() => {
    setTransform((prev) => ({ ...prev, isDragging: false }));
  }, []);

  const handleMouseLeave = useCallback(() => {
    setTransform((prev) => ({ ...prev, isDragging: false }));
  }, []);

  const resetZoom = useCallback(() => {
    setTransform({ scale: 1, offsetX: 0, offsetY: 0, isDragging: false });
  }, []);

  // Coordinate transformations
  const worldToScreen = useCallback(
    (worldX: number, worldY: number) => {
      const baseScale =
        Math.min(canvasSize.width, canvasSize.height) / mapConfig.radarSize;

      const scaledX = (worldX - mapConfig.posX) / mapConfig.scale;
      const scaledY = (mapConfig.posY - worldY) / mapConfig.scale;

      const x = scaledX * baseScale * transform.scale + transform.offsetX;
      const y = scaledY * baseScale * transform.scale + transform.offsetY;

      return { x, y };
    },
    [canvasSize, mapConfig, transform]
  );

  const screenToWorld = useCallback(
    (screenX: number, screenY: number) => {
      const baseScale =
        Math.min(canvasSize.width, canvasSize.height) / mapConfig.radarSize;

      const scaledX =
        (screenX - transform.offsetX) / (baseScale * transform.scale);
      const scaledY =
        (screenY - transform.offsetY) / (baseScale * transform.scale);

      const worldX = scaledX * mapConfig.scale + mapConfig.posX;
      const worldY = mapConfig.posY - scaledY * mapConfig.scale;

      return { x: worldX, y: worldY };
    },
    [canvasSize, mapConfig, transform]
  );

  return {
    canvasSize,
    transform,
    setContainerRef,
    handleWheel,
    handleMouseDown,
    handleMouseMove,
    handleMouseUp,
    handleMouseLeave,
    resetZoom,
    worldToScreen,
    screenToWorld,
  };
}
