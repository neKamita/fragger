import React from "react";
import { Eye, EyeOff } from "lucide-react";

export interface LayerVisibility {
  players: boolean;
  fov: boolean;
  trails: boolean;
  utility: boolean;
  killFeed: boolean;
  bombIndicator: boolean;
  playerNames: boolean;
  healthBars: boolean;
  bulletTracers: boolean;
  soundRadius: boolean;
  grid: boolean;
}

interface LayerControlsProps {
  layers: LayerVisibility;
  onLayerToggle: (layer: keyof LayerVisibility) => void;
  onResetView: () => void;
}

const LAYER_LABELS: Record<keyof LayerVisibility, string> = {
  players: "Players",
  fov: "View Cones",
  trails: "Trails",
  utility: "Utility",
  killFeed: "Kill Feed",
  bombIndicator: "Bomb",
  playerNames: "Names",
  healthBars: "Health",
  bulletTracers: "Tracers",
  soundRadius: "Sound",
  grid: "Grid",
};

export const LayerControls: React.FC<LayerControlsProps> = ({
  layers,
  onLayerToggle,
  onResetView,
}) => {
  const [isExpanded, setIsExpanded] = React.useState(false);

  return (
    <div className="absolute top-4 left-4 z-20">
      {/* Toggle button */}
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="bg-gray-900/90 backdrop-blur-sm border border-gray-700 rounded-lg px-3 py-2 text-sm text-gray-300 hover:bg-gray-800 transition-colors flex items-center gap-2"
      >
        <Eye size={16} />
        <span>Layers</span>
      </button>

      {/* Expanded panel */}
      {isExpanded && (
        <div className="mt-2 bg-gray-900/95 backdrop-blur-sm border border-gray-700 rounded-lg p-3 min-w-[160px]">
          <div className="space-y-1">
            {(Object.keys(layers) as Array<keyof LayerVisibility>).map(
              (layer) => (
                <button
                  key={layer}
                  onClick={() => onLayerToggle(layer)}
                  className={`w-full flex items-center justify-between px-2 py-1.5 rounded text-xs transition-colors ${
                    layers[layer]
                      ? "bg-blue-600/20 text-blue-400"
                      : "bg-gray-800 text-gray-500 hover:bg-gray-700"
                  }`}
                >
                  <span>{LAYER_LABELS[layer]}</span>
                  {layers[layer] ? <Eye size={12} /> : <EyeOff size={12} />}
                </button>
              )
            )}
          </div>

          <hr className="border-gray-700 my-2" />

          <button
            onClick={onResetView}
            className="w-full text-xs text-gray-400 hover:text-white py-1 transition-colors"
          >
            Reset View
          </button>
        </div>
      )}
    </div>
  );
};

// Default layer visibility
export const DEFAULT_LAYERS: LayerVisibility = {
  players: true,
  fov: true,
  trails: false,
  utility: true,
  killFeed: true,
  bombIndicator: true,
  playerNames: true,
  healthBars: true,
  bulletTracers: false,
  soundRadius: false,
  grid: false,
};
