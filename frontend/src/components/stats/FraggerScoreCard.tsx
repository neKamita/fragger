import React from "react";
import { Star, Target, Brain, Trophy, TrendingUp } from "lucide-react";

interface FraggerScoreCardProps {
  score: {
    total: number;
    level: string;
    impact: number;
    mechanics: number;
    tactics: number;
    consistency: number;
  };
}

export const FraggerScoreCard: React.FC<FraggerScoreCardProps> = ({
  score,
}) => {
  const getLevelColor = (level: string) => {
    switch (level) {
      case "Professional":
        return "text-purple-400 bg-purple-900/30";
      case "Advanced":
        return "text-blue-400 bg-blue-900/30";
      case "High Skilled":
        return "text-green-400 bg-green-900/30";
      case "Above Average":
        return "text-cyan-400 bg-cyan-900/30";
      case "Average":
        return "text-yellow-400 bg-yellow-900/30";
      default:
        return "text-gray-400 bg-gray-900/30";
    }
  };

  const getScoreColor = (value: number) => {
    if (value >= 80) return "text-green-400";
    if (value >= 60) return "text-cyan-400";
    if (value >= 40) return "text-yellow-400";
    return "text-orange-400";
  };

  const components = [
    {
      key: "impact",
      label: "Impact",
      value: score.impact,
      weight: "40%",
      icon: Trophy,
    },
    {
      key: "mechanics",
      label: "Mechanics",
      value: score.mechanics,
      weight: "25%",
      icon: Target,
    },
    {
      key: "tactics",
      label: "Tactics",
      value: score.tactics,
      weight: "20%",
      icon: Brain,
    },
    {
      key: "consistency",
      label: "Consistency",
      value: score.consistency,
      weight: "15%",
      icon: TrendingUp,
    },
  ];

  // Calculate radar chart points
  const center = 50;
  const radius = 40;
  const getPoint = (index: number, value: number) => {
    const angle = (Math.PI * 2 * index) / 4 - Math.PI / 2;
    const r = (value / 100) * radius;
    return {
      x: center + r * Math.cos(angle),
      y: center + r * Math.sin(angle),
    };
  };

  const radarPoints = components.map((c, i) => getPoint(i, c.value));
  const radarPath =
    radarPoints
      .map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`)
      .join(" ") + " Z";

  // Background grid
  const gridLevels = [25, 50, 75, 100];

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-lg p-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Star size={18} className="text-yellow-400" />
          <h3 className="font-semibold text-white">FRAGGER Score</h3>
        </div>
        <span
          className={`text-xs px-2 py-1 rounded ${getLevelColor(score.level)}`}
        >
          {score.level}
        </span>
      </div>

      {/* Main Score */}
      <div className="text-center mb-4">
        <div className={`text-5xl font-bold ${getScoreColor(score.total)}`}>
          {score.total.toFixed(0)}
        </div>
        <div className="text-xs text-gray-500 mt-1">out of 100</div>
      </div>

      {/* Radar Chart */}
      <div className="relative w-full aspect-square max-w-[200px] mx-auto mb-4">
        <svg viewBox="0 0 100 100" className="w-full h-full">
          {/* Grid lines */}
          {gridLevels.map((level) => (
            <polygon
              key={level}
              points={[0, 1, 2, 3]
                .map((i) => {
                  const p = getPoint(i, level);
                  return `${p.x},${p.y}`;
                })
                .join(" ")}
              fill="none"
              stroke="rgb(55, 65, 81)"
              strokeWidth="0.5"
            />
          ))}

          {/* Axis lines */}
          {[0, 1, 2, 3].map((i) => {
            const p = getPoint(i, 100);
            return (
              <line
                key={i}
                x1={center}
                y1={center}
                x2={p.x}
                y2={p.y}
                stroke="rgb(55, 65, 81)"
                strokeWidth="0.5"
              />
            );
          })}

          {/* Score area */}
          <path
            d={radarPath}
            fill="rgba(59, 130, 246, 0.3)"
            stroke="rgb(59, 130, 246)"
            strokeWidth="2"
          />

          {/* Score points */}
          {radarPoints.map((p, i) => (
            <circle key={i} cx={p.x} cy={p.y} r="3" fill="rgb(59, 130, 246)" />
          ))}
        </svg>

        {/* Labels */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1 text-[10px] text-gray-400">
          Impact
        </div>
        <div className="absolute top-1/2 right-0 translate-x-1 -translate-y-1/2 text-[10px] text-gray-400">
          Mechanics
        </div>
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1 text-[10px] text-gray-400">
          Tactics
        </div>
        <div className="absolute top-1/2 left-0 -translate-x-1 -translate-y-1/2 text-[10px] text-gray-400">
          Consistency
        </div>
      </div>

      {/* Component Breakdown */}
      <div className="space-y-2">
        {components.map((c) => (
          <div key={c.key} className="flex items-center gap-2">
            <c.icon size={14} className="text-gray-500" />
            <span className="text-xs text-gray-400 flex-1">{c.label}</span>
            <span className="text-[10px] text-gray-600">{c.weight}</span>
            <div className="w-16 h-1.5 bg-gray-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-blue-500"
                style={{ width: `${c.value}%` }}
              />
            </div>
            <span
              className={`text-xs w-8 text-right ${getScoreColor(c.value)}`}
            >
              {c.value.toFixed(0)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};
