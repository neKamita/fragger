import React from "react";
import {
  Play,
  Pause,
  FastForward,
  Rewind,
  SkipBack,
  SkipForward,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

interface PlaybackControlsProps {
  isPlaying: boolean;
  currentTick: number;
  totalTicks: number;
  playbackSpeed: number;
  onPlayPause: () => void;
  onSeek: (tick: number) => void;
  onSpeedChange: (speed: number) => void;
  onFrameStep?: (direction: 1 | -1) => void;
}

const SPEED_PRESETS = [0.25, 0.5, 1, 2, 4, 8];

export const PlaybackControls: React.FC<PlaybackControlsProps> = ({
  isPlaying,
  currentTick,
  totalTicks,
  playbackSpeed,
  onPlayPause,
  onSeek,
  onSpeedChange,
  onFrameStep,
}) => {
  const formatTime = (tick: number) => {
    const seconds = Math.floor(tick / 64);
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, "0")}`;
  };

  const handleFrameBack = () => {
    if (onFrameStep) {
      onFrameStep(-1);
    } else {
      onSeek(Math.max(0, currentTick - 1));
    }
  };

  const handleFrameForward = () => {
    if (onFrameStep) {
      onFrameStep(1);
    } else {
      onSeek(Math.min(totalTicks, currentTick + 1));
    }
  };

  const cycleSpeed = (direction: 1 | -1) => {
    const currentIndex = SPEED_PRESETS.indexOf(playbackSpeed);
    const nextIndex = Math.max(
      0,
      Math.min(SPEED_PRESETS.length - 1, currentIndex + direction)
    );
    onSpeedChange(SPEED_PRESETS[nextIndex]);
  };

  return (
    <div className="bg-gray-900 text-white p-4 flex flex-col gap-3 border-t border-gray-700">
      {/* Timeline Slider */}
      <div className="flex items-center gap-3">
        <span className="text-xs font-mono text-gray-400 w-12">
          {formatTime(currentTick)}
        </span>
        <div className="flex-1 relative">
          <input
            type="range"
            min={0}
            max={totalTicks}
            value={currentTick}
            onChange={(e) => onSeek(Number(e.target.value))}
            className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
          />
        </div>
        <span className="text-xs font-mono text-gray-400 w-12 text-right">
          {formatTime(totalTicks)}
        </span>
      </div>

      {/* Control Buttons */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1">
          {/* Speed Down */}
          <button
            onClick={() => cycleSpeed(-1)}
            className="px-2 py-1 text-xs hover:bg-gray-700 rounded transition-colors"
            title="Slower"
          >
            <Rewind size={14} />
          </button>

          {/* Frame Back */}
          <button
            onClick={handleFrameBack}
            className="p-1.5 hover:bg-gray-700 rounded transition-colors"
            title="Previous frame (1 tick)"
          >
            <ChevronLeft size={18} />
          </button>

          {/* Skip Back 5s */}
          <button
            onClick={() => onSeek(Math.max(0, currentTick - 320))}
            className="p-1.5 hover:bg-gray-700 rounded transition-colors"
            title="Back 5 seconds"
          >
            <SkipBack size={18} />
          </button>

          {/* Play/Pause */}
          <button
            onClick={onPlayPause}
            className="p-3 bg-blue-600 hover:bg-blue-500 rounded-full transition-colors mx-2"
          >
            {isPlaying ? (
              <Pause size={22} fill="currentColor" />
            ) : (
              <Play size={22} fill="currentColor" />
            )}
          </button>

          {/* Skip Forward 5s */}
          <button
            onClick={() => onSeek(Math.min(totalTicks, currentTick + 320))}
            className="p-1.5 hover:bg-gray-700 rounded transition-colors"
            title="Forward 5 seconds"
          >
            <SkipForward size={18} />
          </button>

          {/* Frame Forward */}
          <button
            onClick={handleFrameForward}
            className="p-1.5 hover:bg-gray-700 rounded transition-colors"
            title="Next frame (1 tick)"
          >
            <ChevronRight size={18} />
          </button>

          {/* Speed Up */}
          <button
            onClick={() => cycleSpeed(1)}
            className="px-2 py-1 text-xs hover:bg-gray-700 rounded transition-colors"
            title="Faster"
          >
            <FastForward size={14} />
          </button>
        </div>

        {/* Speed Presets */}
        <div className="flex items-center gap-1">
          {SPEED_PRESETS.map((speed) => (
            <button
              key={speed}
              onClick={() => onSpeedChange(speed)}
              className={`px-2 py-1 text-xs rounded transition-colors ${
                playbackSpeed === speed
                  ? "bg-blue-600 text-white"
                  : "hover:bg-gray-700 text-gray-400"
              }`}
            >
              {speed}x
            </button>
          ))}
        </div>

        {/* Tick Info */}
        <div className="text-xs text-gray-500 font-mono">
          Tick: <span className="text-gray-300">{Math.floor(currentTick)}</span>
        </div>
      </div>
    </div>
  );
};
