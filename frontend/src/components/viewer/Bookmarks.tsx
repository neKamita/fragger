import React, { useState } from "react";
import { Bookmark, Plus, Trash2, Play } from "lucide-react";

export interface BookmarkItem {
  id: string;
  tick: number;
  label: string;
  color: string;
  createdAt: number;
}

interface BookmarksProps {
  bookmarks: BookmarkItem[];
  currentTick: number;
  totalTicks: number;
  onAdd: (bookmark: Omit<BookmarkItem, "id" | "createdAt">) => void;
  onRemove: (id: string) => void;
  onSeek: (tick: number) => void;
}

const COLORS = ["#ef4444", "#f59e0b", "#22c55e", "#3b82f6", "#a855f7"];

export const Bookmarks: React.FC<BookmarksProps> = ({
  bookmarks,
  currentTick,
  totalTicks,
  onAdd,
  onRemove,
  onSeek,
}) => {
  const [isAdding, setIsAdding] = useState(false);
  const [newLabel, setNewLabel] = useState("");
  const [newColor, setNewColor] = useState(COLORS[0]);

  const handleAdd = () => {
    if (newLabel.trim()) {
      onAdd({
        tick: currentTick,
        label: newLabel.trim(),
        color: newColor,
      });
      setNewLabel("");
      setIsAdding(false);
    }
  };

  const formatTime = (tick: number) => {
    const seconds = Math.floor(tick / 64);
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, "0")}`;
  };

  return (
    <div className="bg-gray-900/90 backdrop-blur-sm border border-gray-700 rounded-lg p-2">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-1.5 text-sm font-medium text-white">
          <Bookmark size={14} />
          <span>Bookmarks</span>
        </div>
        <button
          onClick={() => setIsAdding(!isAdding)}
          className="p-1 text-gray-400 hover:text-white hover:bg-gray-700 rounded"
          title="Add Bookmark"
        >
          <Plus size={14} />
        </button>
      </div>

      {/* Add form */}
      {isAdding && (
        <div className="mb-2 p-2 bg-gray-800 rounded border border-gray-600">
          <input
            type="text"
            value={newLabel}
            onChange={(e) => setNewLabel(e.target.value)}
            placeholder="Bookmark name..."
            className="w-full bg-gray-700 text-white text-xs rounded px-2 py-1 mb-2 focus:outline-none focus:ring-1 focus:ring-blue-500"
            autoFocus
            onKeyDown={(e) => e.key === "Enter" && handleAdd()}
          />
          <div className="flex items-center justify-between">
            <div className="flex gap-1">
              {COLORS.map((c) => (
                <button
                  key={c}
                  onClick={() => setNewColor(c)}
                  className={`w-4 h-4 rounded-full border-2 ${
                    newColor === c ? "border-white" : "border-transparent"
                  }`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
            <button
              onClick={handleAdd}
              disabled={!newLabel.trim()}
              className="text-xs bg-blue-600 text-white px-2 py-0.5 rounded disabled:opacity-50"
            >
              Add @ {formatTime(currentTick)}
            </button>
          </div>
        </div>
      )}

      {/* Bookmark list */}
      <div className="space-y-1 max-h-40 overflow-y-auto">
        {bookmarks.length === 0 ? (
          <div className="text-xs text-gray-500 text-center py-2">
            No bookmarks yet
          </div>
        ) : (
          bookmarks.map((bm) => (
            <div
              key={bm.id}
              className="flex items-center gap-2 p-1.5 rounded hover:bg-gray-800 group"
            >
              <div
                className="w-2 h-2 rounded-full flex-shrink-0"
                style={{ backgroundColor: bm.color }}
              />
              <div className="flex-1 min-w-0">
                <div className="text-xs text-white truncate">{bm.label}</div>
                <div className="text-[10px] text-gray-500">
                  {formatTime(bm.tick)}
                </div>
              </div>
              <button
                onClick={() => onSeek(bm.tick)}
                className="p-1 text-gray-500 hover:text-blue-400 opacity-0 group-hover:opacity-100"
                title="Go to bookmark"
              >
                <Play size={10} />
              </button>
              <button
                onClick={() => onRemove(bm.id)}
                className="p-1 text-gray-500 hover:text-red-400 opacity-0 group-hover:opacity-100"
                title="Remove"
              >
                <Trash2 size={10} />
              </button>
            </div>
          ))
        )}
      </div>

      {/* Timeline markers preview */}
      {bookmarks.length > 0 && totalTicks > 0 && (
        <div className="mt-2 pt-2 border-t border-gray-700">
          <div className="h-2 bg-gray-700 rounded-full relative">
            {bookmarks.map((bm) => (
              <div
                key={bm.id}
                className="absolute top-0 w-1 h-full rounded-full cursor-pointer hover:scale-150 transition-transform"
                style={{
                  left: `${(bm.tick / totalTicks) * 100}%`,
                  backgroundColor: bm.color,
                }}
                onClick={() => onSeek(bm.tick)}
                title={`${bm.label} (${formatTime(bm.tick)})`}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
