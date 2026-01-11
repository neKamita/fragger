import React, { useState, useRef, useEffect } from "react";
import {
  Pencil,
  ArrowRight,
  Circle,
  Eraser,
  Undo2,
  Trash2,
} from "lucide-react";

export type DrawingTool = "pen" | "line" | "arrow" | "circle" | "eraser";

interface Point {
  x: number;
  y: number;
}

interface DrawingPath {
  id: string;
  tool: DrawingTool;
  points: Point[];
  color: string;
  strokeWidth: number;
}

interface DrawingCanvasProps {
  width: number;
  height: number;
  enabled: boolean;
}

const COLORS = ["#ef4444", "#3b82f6", "#22c55e", "#f59e0b", "#ffffff"];

export const DrawingCanvas: React.FC<DrawingCanvasProps> = ({
  width,
  height,
  enabled,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [paths, setPaths] = useState<DrawingPath[]>([]);
  const [undoStack, setUndoStack] = useState<DrawingPath[][]>([]);
  const [tool, setTool] = useState<DrawingTool>("pen");
  const [color, setColor] = useState("#ef4444");
  const [isDrawing, setIsDrawing] = useState(false);
  const [currentPath, setCurrentPath] = useState<DrawingPath | null>(null);

  // Redraw canvas when paths change
  useEffect(() => {
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;

    ctx.clearRect(0, 0, width, height);

    paths.forEach((path) => {
      ctx.strokeStyle = path.color;
      ctx.lineWidth = path.strokeWidth;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      if (path.tool === "circle" && path.points.length >= 2) {
        const start = path.points[0];
        const end = path.points[path.points.length - 1];
        const radius = Math.sqrt(
          Math.pow(end.x - start.x, 2) + Math.pow(end.y - start.y, 2)
        );
        ctx.beginPath();
        ctx.arc(start.x, start.y, radius, 0, Math.PI * 2);
        ctx.stroke();
      } else if (path.tool === "arrow" && path.points.length >= 2) {
        const start = path.points[0];
        const end = path.points[path.points.length - 1];
        const angle = Math.atan2(end.y - start.y, end.x - start.x);

        ctx.beginPath();
        ctx.moveTo(start.x, start.y);
        ctx.lineTo(end.x, end.y);
        ctx.stroke();

        // Arrowhead
        ctx.beginPath();
        ctx.moveTo(end.x, end.y);
        ctx.lineTo(
          end.x - 15 * Math.cos(angle - Math.PI / 6),
          end.y - 15 * Math.sin(angle - Math.PI / 6)
        );
        ctx.moveTo(end.x, end.y);
        ctx.lineTo(
          end.x - 15 * Math.cos(angle + Math.PI / 6),
          end.y - 15 * Math.sin(angle + Math.PI / 6)
        );
        ctx.stroke();
      } else if (path.tool === "line" && path.points.length >= 2) {
        ctx.beginPath();
        ctx.moveTo(path.points[0].x, path.points[0].y);
        ctx.lineTo(
          path.points[path.points.length - 1].x,
          path.points[path.points.length - 1].y
        );
        ctx.stroke();
      } else {
        ctx.beginPath();
        path.points.forEach((pt, i) => {
          if (i === 0) ctx.moveTo(pt.x, pt.y);
          else ctx.lineTo(pt.x, pt.y);
        });
        ctx.stroke();
      }
    });
  }, [paths, width, height]);

  const handleMouseDown = (e: React.MouseEvent) => {
    if (!enabled) return;

    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;

    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    setIsDrawing(true);
    setCurrentPath({
      id: Date.now().toString(),
      tool,
      points: [{ x, y }],
      color: tool === "eraser" ? "#0a0a0a" : color,
      strokeWidth: tool === "eraser" ? 20 : 3,
    });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDrawing || !currentPath) return;

    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;

    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    setCurrentPath({
      ...currentPath,
      points: [...currentPath.points, { x, y }],
    });
  };

  const handleMouseUp = () => {
    if (!currentPath) return;

    setUndoStack([...undoStack, paths]);
    setPaths([...paths, currentPath]);
    setCurrentPath(null);
    setIsDrawing(false);
  };

  const handleUndo = () => {
    if (undoStack.length === 0) return;
    const prev = undoStack[undoStack.length - 1];
    setUndoStack(undoStack.slice(0, -1));
    setPaths(prev);
  };

  const handleClear = () => {
    setUndoStack([...undoStack, paths]);
    setPaths([]);
  };

  if (!enabled) return null;

  return (
    <div className="absolute inset-0 z-25 pointer-events-auto">
      {/* Canvas */}
      <canvas
        ref={canvasRef}
        width={width}
        height={height}
        className="absolute inset-0"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        style={{ cursor: tool === "eraser" ? "cell" : "crosshair" }}
      />

      {/* Toolbar */}
      <div className="absolute top-4 left-1/2 -translate-x-1/2 bg-gray-900/95 backdrop-blur-sm border border-gray-700 rounded-lg p-1.5 flex gap-1">
        {/* Tools */}
        {(
          [
            { id: "pen", icon: <Pencil size={14} /> },
            {
              id: "line",
              icon: (
                <ArrowRight size={14} style={{ transform: "rotate(-45deg)" }} />
              ),
            },
            { id: "arrow", icon: <ArrowRight size={14} /> },
            { id: "circle", icon: <Circle size={14} /> },
            { id: "eraser", icon: <Eraser size={14} /> },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            onClick={() => setTool(t.id)}
            className={`p-1.5 rounded transition-colors ${
              tool === t.id
                ? "bg-blue-600 text-white"
                : "text-gray-400 hover:bg-gray-700 hover:text-white"
            }`}
            title={t.id}
          >
            {t.icon}
          </button>
        ))}

        <div className="w-px bg-gray-600 mx-1" />

        {/* Colors */}
        {COLORS.map((c) => (
          <button
            key={c}
            onClick={() => setColor(c)}
            className={`w-5 h-5 rounded-full border-2 ${
              color === c ? "border-white" : "border-transparent"
            }`}
            style={{ backgroundColor: c }}
          />
        ))}

        <div className="w-px bg-gray-600 mx-1" />

        {/* Actions */}
        <button
          onClick={handleUndo}
          disabled={undoStack.length === 0}
          className="p-1.5 text-gray-400 hover:bg-gray-700 hover:text-white rounded disabled:opacity-30"
          title="Undo"
        >
          <Undo2 size={14} />
        </button>
        <button
          onClick={handleClear}
          className="p-1.5 text-gray-400 hover:bg-gray-700 hover:text-white rounded"
          title="Clear All"
        >
          <Trash2 size={14} />
        </button>
      </div>
    </div>
  );
};
