import React, { useState } from "react";
import { BarChart3, Target, Brain, Map, Users, X, Loader2 } from "lucide-react";
import { PlayerStatsCard } from "../stats/PlayerStatsCard";
import { AimStatsCard } from "../stats/AimStatsCard";
import { TacticalStats } from "../stats/TacticalStats";
import { ClutchStats } from "../stats/ClutchStats";
import { UtilityStats } from "../stats/UtilityStats";
import { EconomyStats } from "../stats/EconomyStats";
import { Rating30Card } from "../stats/Rating30Card";
import { MentalStatsCard } from "../stats/MentalStatsCard";
import { StreakAnalysis } from "../stats/StreakAnalysis";
import { SideStatsCard } from "../stats/SideStatsCard";
import { RoundTypeStats } from "../stats/RoundTypeStats";
import { MapStatsCard } from "../stats/MapStatsCard";
import { AccuracyChart } from "../stats/AccuracyChart";
import { FraggerScoreCard } from "../stats/FraggerScoreCard";

// Types for stats data from API
export interface PlayerStatsData {
  player: {
    name: string;
    kills: number;
    deaths: number;
    assists: number;
    adr: number;
    kast: number;
    hsPercent: number;
    rating: number;
    rating2: number;
  };
  aim: {
    accuracyPercent: number;
    headshotAccuracy: number;
    firstBulletAccuracy: number;
    averageReactionTime: number;
    timeToKill: number;
    sprayControlScore: number;
    tapKills: number;
    burstKills: number;
    sprayKills: number;
    movingAccuracy: number;
    quickScopeKills: number;
    hardScopeKills: number;
  };
  tactical: {
    tradeSuccessRate: number;
    avgTradeTime: number;
    baitRating: number;
    supportScore: number;
    flashAssists: number;
    refragCount: number;
    dropsGiven: number;
    infoGatherScore: number;
    rotationTimingScore: number;
    fakeDetectionRate: number;
  };
  clutches: {
    vs1: { attempts: number; wins: number };
    vs2: { attempts: number; wins: number };
    vs3: { attempts: number; wins: number };
    vs4: { attempts: number; wins: number };
    vs5: { attempts: number; wins: number };
  };
  utility: {
    flashAssists: number;
    enemiesFlashed: number;
    flashesThrown: number;
    heDamage: number;
    heThrown: number;
    molotovDamage: number;
    molotovThrown: number;
    smokesThrown: number;
    utilityDamagePerRound: number;
  };
  economy: {
    totalMoneySpent: number;
    equipmentValue: number;
    ecoRoundsWon: number;
    ecoRoundsTotal: number;
    forceRoundsWon: number;
    forceRoundsTotal: number;
    ecoKills: number;
    antiEcoKills: number;
    saveRounds: number;
    damagePerDollar: number;
  };
  rating30: {
    killsRating: number;
    damageRating: number;
    survivalRating: number;
    kastRating: number;
    multiKillRating: number;
    roundSwing: number;
    rating: number;
  };
  mental: {
    consistencyScore: number;
    ratingStdDev: number;
    tiltIndicator: number;
    comebackRating: number;
    comebackWinRate: number;
    pressureRating: number;
    momentumScore: number;
  };
  streak: {
    currentWinStreak: number;
    currentLossStreak: number;
    maxWinStreak: number;
    maxLossStreak: number;
    performanceInWinStreak: number;
    performanceInLossStreak: number;
  };
  side: {
    tSide: {
      roundsPlayed: number;
      roundsWon: number;
      winRate: number;
      rating: number;
      entrySuccessRate: number;
      bombPlantParticipation: number;
    };
    ctSide: {
      roundsPlayed: number;
      roundsWon: number;
      winRate: number;
      rating: number;
      retakeSuccessRate: number;
      anchorEffectiveness: number;
    };
  };
  roundType: {
    pistolWinRate: number;
    pistolRating: number;
    ecoWinRate: number;
    forceWinRate: number;
    fullBuyWinRate: number;
    fullBuyRating: number;
    antiEcoDeaths: number;
    overtimeWinRate: number;
    overtimeRating: number;
    comebackRating: number;
  };
  maps: Array<{
    map: string;
    matchCount: number;
    winRate: number;
    rating: number;
    kdRatio: number;
  }>;
  weapons: Array<{
    weapon: string;
    accuracy: number;
    hsPercent: number;
    shots: number;
  }>;
  rounds: number;
  fraggerScore?: {
    total: number;
    level: string;
    impact: number;
    mechanics: number;
    tactics: number;
    consistency: number;
  };
}

interface PlayerStatsPanelProps {
  selectedPlayerId?: string;
  isOpen: boolean;
  onClose: () => void;
  stats?: PlayerStatsData;
  isLoading?: boolean;
}

type Tab = "overview" | "aim" | "mental" | "context";

export const PlayerStatsPanel: React.FC<PlayerStatsPanelProps> = ({
  isOpen,
  onClose,
  stats,
  isLoading = false,
}) => {
  const [activeTab, setActiveTab] = useState<Tab>("overview");

  if (!isOpen) return null;

  const tabs: { id: Tab; label: string; icon: React.ElementType }[] = [
    { id: "overview", label: "Overview", icon: BarChart3 },
    { id: "aim", label: "Aim", icon: Target },
    { id: "mental", label: "Mental", icon: Brain },
    { id: "context", label: "Context", icon: Map },
  ];

  return (
    <div className="fixed right-0 top-0 h-full w-[420px] bg-gray-950 border-l border-gray-800 z-50 flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-800">
        <h2 className="text-lg font-semibold text-white flex items-center gap-2">
          <Users size={20} />
          Player Statistics
        </h2>
        <button
          onClick={onClose}
          className="text-gray-400 hover:text-white transition"
        >
          <X size={20} />
        </button>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-800">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex-1 py-2 px-3 text-sm flex items-center justify-center gap-1 transition ${
              activeTab === tab.id
                ? "text-white border-b-2 border-blue-500"
                : "text-gray-500 hover:text-gray-300"
            }`}
          >
            <tab.icon size={14} />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {isLoading && (
          <div className="flex items-center justify-center py-12">
            <Loader2 size={32} className="animate-spin text-blue-400" />
          </div>
        )}

        {!isLoading && !stats && (
          <div className="text-center py-12 text-gray-500">
            Select a player to view statistics
          </div>
        )}

        {!isLoading && stats && (
          <>
            {activeTab === "overview" && (
              <>
                {stats.fraggerScore && (
                  <FraggerScoreCard score={stats.fraggerScore} />
                )}
                <PlayerStatsCard stats={stats.player} />
                <Rating30Card rating={stats.rating30} />
                <ClutchStats clutches={stats.clutches} />
                <UtilityStats utility={stats.utility} rounds={stats.rounds} />
                <EconomyStats economy={stats.economy} />
              </>
            )}

            {activeTab === "aim" && (
              <>
                <AimStatsCard stats={stats.aim} />
                <AccuracyChart weapons={stats.weapons} />
                <TacticalStats stats={stats.tactical} />
              </>
            )}

            {activeTab === "mental" && (
              <>
                <MentalStatsCard stats={stats.mental} />
                <StreakAnalysis stats={stats.streak} />
              </>
            )}

            {activeTab === "context" && (
              <>
                <SideStatsCard
                  tSide={stats.side.tSide}
                  ctSide={stats.side.ctSide}
                  preferredSide={
                    stats.side.tSide.rating > stats.side.ctSide.rating
                      ? "T"
                      : stats.side.ctSide.rating > stats.side.tSide.rating
                      ? "CT"
                      : "Balanced"
                  }
                />
                <RoundTypeStats stats={stats.roundType} />
                <MapStatsCard maps={stats.maps} />
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
};
