package analytics

import (
	"math"
)

// HLTVRating30 implements HLTV Rating 3.0 calculation
// Based on: https://www.hltv.org/news/33573/introducing-rating-30

// PlayerStats holds raw stats for rating calculation
type PlayerStats struct {
	SteamID          uint64
	Kills            int
	Deaths           int
	Assists          int
	ADR              float64 // Average Damage per Round
	KAST             float64 // Kill/Assist/Survived/Traded percentage
	SurvivalRate     float64 // Rounds survived / Rounds played
	TradeKills       int
	FlashAssists     int
	ImpactRating     float64 // Calculated separately
	RoundsPlayed     int
	HeadshotPerc     float64
	OpeningKills     int
	OpeningDeaths    int
	ClutchesWon      int
	ClutchesPlayed   int
	MultiKills       int // 3k, 4k, 5k
}

// RatingResult contains calculated rating components
type RatingResult struct {
	SteamID       uint64  `json:"steam_id"`
	OverallRating float64 `json:"rating"`
	KPR           float64 `json:"kpr"`      // Kills per round
	DPR           float64 `json:"dpr"`      // Deaths per round
	Impact        float64 `json:"impact"`   // Opening kills, multi-kills
	ADR           float64 `json:"adr"`      // Average damage per round
	KAST          float64 `json:"kast"`     // Kill/Assist/Survived/Traded
	Survival      float64 `json:"survival"` // Survival rate
}

// Rating30 weights (approximate - actual HLTV weights are proprietary)
const (
	weightKPR      = 0.285  // Reduced from 2.0 emphasis
	weightDPR      = -0.219 // Deaths hurt rating
	weightImpact   = 0.320  // High value actions
	weightADR      = 0.170  // Damage contribution
	weightKAST     = 0.290  // Consistency
	weightSurvival = 0.075  // Staying alive
)

// Average benchmark values (professional level)
const (
	avgKPR      = 0.68
	avgDPR      = 0.66
	avgImpact   = 1.05
	avgADR      = 75.0
	avgKAST     = 70.0  // percentage
	avgSurvival = 0.342
)

// CalculateRating30 computes HLTV Rating 3.0 for a player
func CalculateRating30(stats PlayerStats) RatingResult {
	if stats.RoundsPlayed == 0 {
		return RatingResult{SteamID: stats.SteamID, OverallRating: 0}
	}

	rounds := float64(stats.RoundsPlayed)

	// Calculate per-round metrics
	kpr := float64(stats.Kills) / rounds
	dpr := float64(stats.Deaths) / rounds

	// Calculate Impact rating (opening kills, multi-kills, clutches)
	impact := calculateImpact(stats, rounds)

	// Normalize metrics against averages
	kprNorm := normalizeMetric(kpr, avgKPR)
	dprNorm := normalizeMetric(dpr, avgDPR)
	impactNorm := normalizeMetric(impact, avgImpact)
	adrNorm := normalizeMetric(stats.ADR, avgADR)
	kastNorm := normalizeMetric(stats.KAST, avgKAST)
	survivalNorm := normalizeMetric(stats.SurvivalRate, avgSurvival)

	// Calculate weighted rating
	rating := 1.0 + // Base rating
		(kprNorm-1.0)*weightKPR +
		(1.0-dprNorm)*weightDPR +
		(impactNorm-1.0)*weightImpact +
		(adrNorm-1.0)*weightADR +
		(kastNorm-1.0)*weightKAST +
		(survivalNorm-1.0)*weightSurvival

	// Clamp rating to reasonable bounds
	rating = math.Max(0.0, math.Min(3.0, rating))

	return RatingResult{
		SteamID:       stats.SteamID,
		OverallRating: math.Round(rating*100) / 100,
		KPR:           math.Round(kpr*100) / 100,
		DPR:           math.Round(dpr*100) / 100,
		Impact:        math.Round(impact*100) / 100,
		ADR:           math.Round(stats.ADR*10) / 10,
		KAST:          math.Round(stats.KAST*10) / 10,
		Survival:      math.Round(stats.SurvivalRate*1000) / 10,
	}
}

// calculateImpact computes impact rating from high-value actions
func calculateImpact(stats PlayerStats, rounds float64) float64 {
	if rounds == 0 {
		return 0
	}

	// Opening duel contribution
	openingKillRate := float64(stats.OpeningKills) / rounds
	openingDeathRate := float64(stats.OpeningDeaths) / rounds
	openingDiff := openingKillRate - openingDeathRate

	// Multi-kill contribution (3k, 4k, 5k)
	multiKillRate := float64(stats.MultiKills) / rounds

	// Clutch contribution
	clutchRate := 0.0
	if stats.ClutchesPlayed > 0 {
		clutchRate = float64(stats.ClutchesWon) / float64(stats.ClutchesPlayed)
	}

	// Combine with weights
	impact := 1.0 +
		openingDiff*2.0 +
		multiKillRate*3.0 +
		clutchRate*0.5

	return math.Max(0, impact)
}

// normalizeMetric normalizes a metric against its average
func normalizeMetric(value, average float64) float64 {
	if average == 0 {
		return 1.0
	}
	return value / average
}

// CalculateKAST computes KAST percentage
func CalculateKAST(
	roundsPlayed int,
	roundsWithKill int,
	roundsWithAssist int,
	roundsSurvived int,
	roundsTraded int,
) float64 {
	if roundsPlayed == 0 {
		return 0
	}

	// KAST = rounds where player got K, A, S, or was Traded
	// Must deduplicate overlapping rounds
	kastRounds := 0
	for r := 0; r < roundsPlayed; r++ {
		// In actual implementation, track per-round
		// Here we use approximation
		kastRounds++
	}

	// Approximate formula
	uniqueKAST := roundsWithKill + roundsWithAssist + roundsSurvived + roundsTraded
	// Rough dedup factor
	kastRounds = int(float64(uniqueKAST) * 0.85)
	kastRounds = min(kastRounds, roundsPlayed)

	return float64(kastRounds) / float64(roundsPlayed) * 100
}

func min(a, b int) int {
	if a < b {
		return a
	}
	return b
}
