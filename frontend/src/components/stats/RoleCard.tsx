import React from "react";
import {
  User,
  Target,
  Shield,
  Eye,
  Users,
  Anchor,
  Sparkles,
} from "lucide-react";

interface RoleCardProps {
  role: {
    primaryRole: string;
    secondaryRole: string;
    roleProbability: number;
    roleEffectiveness: number;
    roleProbabilities: Record<string, number>;
    strengths: string[];
    improvements: string[];
  };
}

const ROLE_CONFIG: Record<
  string,
  { icon: React.ElementType; color: string; description: string }
> = {
  "Entry Fragger": {
    icon: Target,
    color: "text-red-400",
    description: "First in, high impact",
  },
  AWPer: {
    icon: Eye,
    color: "text-purple-400",
    description: "Sniper specialist",
  },
  Support: { icon: Users, color: "text-blue-400", description: "Team enabler" },
  Lurker: {
    icon: User,
    color: "text-orange-400",
    description: "Flanking specialist",
  },
  IGL: { icon: Sparkles, color: "text-yellow-400", description: "Team leader" },
  Anchor: { icon: Anchor, color: "text-cyan-400", description: "Site holder" },
  Flexible: {
    icon: Shield,
    color: "text-gray-400",
    description: "Adaptable player",
  },
};

export const RoleCard: React.FC<RoleCardProps> = ({ role }) => {
  const primary = ROLE_CONFIG[role.primaryRole] || ROLE_CONFIG["Flexible"];
  const PrimaryIcon = primary.icon;

  const getEffectivenessColor = (value: number) => {
    if (value >= 80) return "text-green-400";
    if (value >= 60) return "text-cyan-400";
    if (value >= 40) return "text-yellow-400";
    return "text-orange-400";
  };

  // Sort roles by probability
  const sortedRoles = Object.entries(role.roleProbabilities)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 3);

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-lg p-4">
      {/* Header */}
      <div className="flex items-center gap-3 mb-4">
        <div className={`p-2 rounded-lg bg-gray-800 ${primary.color}`}>
          <PrimaryIcon size={24} />
        </div>
        <div>
          <h3 className="font-semibold text-white">{role.primaryRole}</h3>
          <p className="text-xs text-gray-500">{primary.description}</p>
        </div>
        <div className="ml-auto text-right">
          <div className="text-sm text-gray-400">Confidence</div>
          <div className="text-lg font-bold text-white">
            {role.roleProbability.toFixed(0)}%
          </div>
        </div>
      </div>

      {/* Effectiveness Bar */}
      <div className="mb-4">
        <div className="flex justify-between text-sm mb-1">
          <span className="text-gray-400">Role Effectiveness</span>
          <span className={getEffectivenessColor(role.roleEffectiveness)}>
            {role.roleEffectiveness.toFixed(0)}/100
          </span>
        </div>
        <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-blue-500 to-cyan-400"
            style={{ width: `${role.roleEffectiveness}%` }}
          />
        </div>
      </div>

      {/* Role Probabilities */}
      <div className="mb-4 space-y-2">
        <div className="text-xs text-gray-500 mb-1">Role Analysis</div>
        {sortedRoles.map(([roleName, probability]) => {
          const config = ROLE_CONFIG[roleName] || ROLE_CONFIG["Flexible"];
          const Icon = config.icon;
          return (
            <div key={roleName} className="flex items-center gap-2">
              <Icon size={12} className={config.color} />
              <span className="text-xs text-gray-400 w-20">{roleName}</span>
              <div className="flex-1 h-1.5 bg-gray-800 rounded-full">
                <div
                  className="h-full bg-blue-500 rounded-full"
                  style={{ width: `${probability}%` }}
                />
              </div>
              <span className="text-xs text-gray-500 w-8 text-right">
                {probability.toFixed(0)}%
              </span>
            </div>
          );
        })}
      </div>

      {/* Secondary Role */}
      {role.secondaryRole && (
        <div className="text-xs text-gray-500">
          Secondary: <span className="text-gray-400">{role.secondaryRole}</span>
        </div>
      )}

      {/* Strengths & Improvements */}
      {(role.strengths.length > 0 || role.improvements.length > 0) && (
        <div className="mt-3 pt-3 border-t border-gray-800 grid grid-cols-2 gap-2">
          {role.strengths.length > 0 && (
            <div>
              <div className="text-[10px] text-green-400 mb-1">Strengths</div>
              {role.strengths.slice(0, 2).map((s, i) => (
                <div key={i} className="text-[10px] text-gray-400">
                  + {s}
                </div>
              ))}
            </div>
          )}
          {role.improvements.length > 0 && (
            <div>
              <div className="text-[10px] text-orange-400 mb-1">Improve</div>
              {role.improvements.slice(0, 2).map((s, i) => (
                <div key={i} className="text-[10px] text-gray-400">
                  - {s}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
