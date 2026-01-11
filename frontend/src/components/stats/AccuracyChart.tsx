import React from "react";
import { Target, Crosshair } from "lucide-react";

interface WeaponData {
  weapon: string;
  accuracy: number;
  hsPercent: number;
  shots: number;
}

interface AccuracyChartProps {
  weapons: WeaponData[];
}

export const AccuracyChart: React.FC<AccuracyChartProps> = ({ weapons }) => {
  const maxAccuracy = Math.max(...weapons.map((w) => w.accuracy), 50);

  const getAccuracyColor = (acc: number) => {
    if (acc >= 35) return "bg-green-500";
    if (acc >= 25) return "bg-yellow-500";
    if (acc >= 15) return "bg-orange-500";
    return "bg-red-500";
  };

  const getHSColor = (hs: number) => {
    if (hs >= 50) return "text-green-400";
    if (hs >= 35) return "text-yellow-400";
    return "text-gray-400";
  };

  // Sort by shots (most used first)
  const sortedWeapons = [...weapons].sort((a, b) => b.shots - a.shots);

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-lg p-4">
      {/* Header */}
      <div className="flex items-center gap-2 mb-4">
        <Target size={18} className="text-orange-400" />
        <h3 className="font-semibold text-white">Weapon Accuracy</h3>
      </div>

      {/* Weapons List */}
      <div className="space-y-3">
        {sortedWeapons.map((weapon) => (
          <div key={weapon.weapon} className="flex items-center gap-3">
            {/* Weapon Name */}
            <div className="w-16 text-sm text-gray-400 truncate">
              {weapon.weapon}
            </div>

            {/* Accuracy Bar */}
            <div className="flex-1">
              <div className="h-4 bg-gray-800 rounded-full overflow-hidden">
                <div
                  className={`h-full ${getAccuracyColor(
                    weapon.accuracy
                  )} transition-all`}
                  style={{ width: `${(weapon.accuracy / maxAccuracy) * 100}%` }}
                />
              </div>
            </div>

            {/* Accuracy % */}
            <div className="w-12 text-right text-sm font-medium text-white">
              {weapon.accuracy.toFixed(1)}%
            </div>

            {/* HS % */}
            <div
              className={`w-12 text-right text-xs ${getHSColor(
                weapon.hsPercent
              )}`}
            >
              <Crosshair size={10} className="inline mr-0.5" />
              {weapon.hsPercent.toFixed(0)}%
            </div>
          </div>
        ))}
      </div>

      {/* Legend */}
      <div className="mt-4 pt-3 border-t border-gray-800 flex justify-between text-[10px] text-gray-600">
        <span>Accuracy %</span>
        <span>
          <Crosshair size={8} className="inline" /> = Headshot %
        </span>
      </div>
    </div>
  );
};
