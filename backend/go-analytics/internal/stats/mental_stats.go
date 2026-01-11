package stats

import (
	"math"
)

// MentalStats contains mental game and consistency metrics
// Based on brain.md lines 804-835
type MentalStats struct {
	// Consistency Score (0-100)
	// Lower std deviation = higher consistency
	ConsistencyScore float32 `json:"consistencyScore"`
	RatingStdDev     float32 `json:"ratingStdDev"`
	AverageRating    float32 `json:"averageRating"`
	RatingVariance   float32 `json:"ratingVariance"`

	// Tilt Indicator (-1 to +1)
	// Negative = tilts easily, Positive = mentally resilient
	TiltIndicator      float32 `json:"tiltIndicator"`
	PerformanceAfterDeath float32 `json:"performanceAfterDeath"` // Rating in rounds after death
	RecoveryRounds     int     `json:"recoveryRounds"`       // Rounds to recover after bad round

	// Comeback Performance
	ComebackRating      float32 `json:"comebackRating"`      // Rating when team losing
	ComebackKills       int     `json:"comebackKills"`
	ComebackRounds      int     `json:"comebackRounds"`
	ComebackWinRate     float32 `json:"comebackWinRate"`     // Team wins when behind

	// Pressure Performance
	PressureRating      float32 `json:"pressureRating"`      // Rating in crucial rounds
	PressureRounds      int     `json:"pressureRounds"`      // Rounds at 14-X or X-14
	ClutchUnderPressure int     `json:"clutchUnderPressure"` // Clutches in important rounds
	MatchPointRating    float32 `json:"matchPointRating"`    // Rating at match point

	// Streak Analysis
	CurrentWinStreak    int     `json:"currentWinStreak"`
	CurrentLossStreak   int     `json:"currentLossStreak"`
	MaxWinStreak        int     `json:"maxWinStreak"`
	MaxLossStreak       int     `json:"maxLossStreak"`
	PerformanceInWinStreak  float32 `json:"performanceInWinStreak"`  // Rating during win streaks
	PerformanceInLossStreak float32 `json:"performanceInLossStreak"` // Rating during loss streaks
	MomentumScore       float32 `json:"momentumScore"`       // Overall momentum resilience
}

// MatchPerformance represents a single match's performance for consistency calculation
type MatchPerformance struct {
	MatchID   string  `json:"matchId"`
	Rating    float32 `json:"rating"`
	Won       bool    `json:"won"`
	ScoreDiff int     `json:"scoreDiff"` // Positive = win margin, Negative = loss margin
}

// RoundPerformance represents performance in a specific round
type RoundPerformance struct {
	RoundNumber int     `json:"roundNumber"`
	Kills       int     `json:"kills"`
	Deaths      int     `json:"deaths"`
	Damage      int     `json:"damage"`
	TeamScore   int     `json:"teamScore"`
	EnemyScore  int     `json:"enemyScore"`
	WonRound    bool    `json:"wonRound"`
	IsPressure  bool    `json:"isPressure"` // Match point, OT, etc.
}

// CalculateMentalStats computes mental game metrics from match history
func CalculateMentalStats(matches []MatchPerformance, rounds []RoundPerformance) *MentalStats {
	stats := &MentalStats{}

	if len(matches) == 0 {
		return stats
	}

	// Calculate Consistency Score
	calculateConsistency(stats, matches)

	// Calculate Tilt Indicator
	calculateTilt(stats, rounds)

	// Calculate Comeback Performance
	calculateComeback(stats, rounds)

	// Calculate Pressure Performance
	calculatePressure(stats, rounds)

	// Calculate Streak Analysis
	calculateStreaks(stats, matches)

	return stats
}

// calculateConsistency computes consistency score from rating variance
func calculateConsistency(stats *MentalStats, matches []MatchPerformance) {
	if len(matches) < 2 {
		stats.ConsistencyScore = 50
		return
	}

	// Calculate mean rating
	var sum float32
	for _, m := range matches {
		sum += m.Rating
	}
	stats.AverageRating = sum / float32(len(matches))

	// Calculate variance and std deviation
	var varianceSum float32
	for _, m := range matches {
		diff := m.Rating - stats.AverageRating
		varianceSum += diff * diff
	}
	stats.RatingVariance = varianceSum / float32(len(matches))
	stats.RatingStdDev = float32(math.Sqrt(float64(stats.RatingVariance)))

	// Convert to 0-100 score (lower std dev = higher score)
	// Perfect consistency (0 std dev) = 100
	// Bad consistency (0.5 std dev) = 0
	consistency := 100 - (stats.RatingStdDev / 0.5 * 100)
	if consistency < 0 {
		consistency = 0
	}
	if consistency > 100 {
		consistency = 100
	}
	stats.ConsistencyScore = consistency
}

// calculateTilt detects performance drops after deaths
func calculateTilt(stats *MentalStats, rounds []RoundPerformance) {
	if len(rounds) < 5 {
		stats.TiltIndicator = 0
		return
	}

	var afterDeathSum, afterDeathCount float32
	var normalSum, normalCount float32

	for i, round := range rounds {
		performance := float32(round.Kills) - float32(round.Deaths)*0.5 + float32(round.Damage)/100

		// Check if previous round had death
		if i > 0 && rounds[i-1].Deaths > 0 {
			afterDeathSum += performance
			afterDeathCount++
		} else {
			normalSum += performance
			normalCount++
		}
	}

	stats.PerformanceAfterDeath = 0
	if afterDeathCount > 0 {
		afterDeathAvg := afterDeathSum / afterDeathCount
		normalAvg := normalSum / normalCount

		// Tilt indicator: positive = performs same/better after death
		// negative = performs worse after death
		if normalAvg > 0 {
			stats.TiltIndicator = (afterDeathAvg - normalAvg) / normalAvg
		}
		stats.PerformanceAfterDeath = afterDeathAvg
	}

	// Clamp to -1 to 1
	if stats.TiltIndicator < -1 {
		stats.TiltIndicator = -1
	}
	if stats.TiltIndicator > 1 {
		stats.TiltIndicator = 1
	}
}

// calculateComeback computes performance when team is losing
func calculateComeback(stats *MentalStats, rounds []RoundPerformance) {
	var comebackKills, comebackRounds, comebackWins int

	for _, round := range rounds {
		// Behind by 3+ rounds
		if round.EnemyScore >= round.TeamScore+3 {
			comebackRounds++
			comebackKills += round.Kills
			if round.WonRound {
				comebackWins++
			}
		}
	}

	stats.ComebackRounds = comebackRounds
	stats.ComebackKills = comebackKills

	if comebackRounds > 0 {
		stats.ComebackWinRate = float32(comebackWins) / float32(comebackRounds) * 100
		stats.ComebackRating = float32(comebackKills) / float32(comebackRounds)
	}
}

// calculatePressure computes performance in high-stakes rounds
func calculatePressure(stats *MentalStats, rounds []RoundPerformance) {
	var pressureKills, pressureRounds, pressureWins int

	for _, round := range rounds {
		// Match point or overtime-like situations
		if round.TeamScore >= 12 || round.EnemyScore >= 12 || round.IsPressure {
			pressureRounds++
			pressureKills += round.Kills
			if round.WonRound {
				pressureWins++
			}
		}
	}

	stats.PressureRounds = pressureRounds

	if pressureRounds > 0 {
		stats.PressureRating = float32(pressureKills) / float32(pressureRounds)
	}
}

// calculateStreaks analyzes win/loss streaks
func calculateStreaks(stats *MentalStats, matches []MatchPerformance) {
	if len(matches) == 0 {
		return
	}

	var currentWin, currentLoss int
	var maxWin, maxLoss int
	var winStreakRating, winStreakCount float32
	var lossStreakRating, lossStreakCount float32

	for _, m := range matches {
		if m.Won {
			currentWin++
			currentLoss = 0
			if currentWin > maxWin {
				maxWin = currentWin
			}
			// Track performance during win streak
			if currentWin >= 2 {
				winStreakRating += m.Rating
				winStreakCount++
			}
		} else {
			currentLoss++
			currentWin = 0
			if currentLoss > maxLoss {
				maxLoss = currentLoss
			}
			// Track performance during loss streak
			if currentLoss >= 2 {
				lossStreakRating += m.Rating
				lossStreakCount++
			}
		}
	}

	stats.CurrentWinStreak = currentWin
	stats.CurrentLossStreak = currentLoss
	stats.MaxWinStreak = maxWin
	stats.MaxLossStreak = maxLoss

	if winStreakCount > 0 {
		stats.PerformanceInWinStreak = winStreakRating / winStreakCount
	}
	if lossStreakCount > 0 {
		stats.PerformanceInLossStreak = lossStreakRating / lossStreakCount
	}

	// Momentum score: how well player performs across all situations
	// Higher = performs well regardless of momentum
	if winStreakCount > 0 && lossStreakCount > 0 {
		diff := stats.PerformanceInWinStreak - stats.PerformanceInLossStreak
		stats.MomentumScore = 100 - (diff * 50) // Less difference = better score
		if stats.MomentumScore < 0 {
			stats.MomentumScore = 0
		}
		if stats.MomentumScore > 100 {
			stats.MomentumScore = 100
		}
	} else {
		stats.MomentumScore = 50
	}
}
