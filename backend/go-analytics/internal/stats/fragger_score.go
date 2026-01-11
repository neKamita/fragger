package stats

// FraggerScore is the proprietary 0-100 rating system
// Based on brain.md lines 838-888
// Weights: Impact (40%), Mechanics (25%), Tactics (20%), Consistency (15%)
type FraggerScore struct {
	// Final score 0-100
	Total       float32 `json:"total"`
	Level       string  `json:"level"` // Professional, Advanced, HighSkilled, etc.

	// Component scores (0-100 each)
	Impact      float32 `json:"impact"`      // 40% weight
	Mechanics   float32 `json:"mechanics"`   // 25% weight
	Tactics     float32 `json:"tactics"`     // 20% weight
	Consistency float32 `json:"consistency"` // 15% weight

	// Detailed breakdown
	ImpactDetails      ImpactScore      `json:"impactDetails"`
	MechanicsDetails   MechanicsScore   `json:"mechanicsDetails"`
	TacticsDetails     TacticsScore     `json:"tacticsDetails"`
	ConsistencyDetails ConsistencyScore `json:"consistencyDetails"`
}

// ImpactScore (40% of total)
// Влияние на исход раундов
type ImpactScore struct {
	Score              float32 `json:"score"`
	RoundWinContrib    float32 `json:"roundWinContribution"`   // Impact on round wins
	OpeningImpact      float32 `json:"openingImpact"`          // Opening kills value
	ClutchImpact       float32 `json:"clutchImpact"`           // Clutch performance
	ImportantRoundPerf float32 `json:"importantRoundPerf"`     // Critical round play
	MomentumShift      float32 `json:"momentumShiftContrib"`   // Momentum swings caused
}

// MechanicsScore (25% of total)
// Aim, movement, utility
type MechanicsScore struct {
	Score           float32 `json:"score"`
	AimQuality      float32 `json:"aimQuality"`       // Accuracy, HS%, TTD
	MovementQuality float32 `json:"movementQuality"`  // Counter-strafe, peeking
	UtilityUsage    float32 `json:"utilityUsage"`     // Effective utility
	WeaponProf      float32 `json:"weaponProficiency"`// Multi-weapon skill
}

// TacticsScore (20% of total)
// Positioning, timing, game sense
type TacticsScore struct {
	Score            float32 `json:"score"`
	PositioningQual  float32 `json:"positioningQuality"`
	TimingDecisions  float32 `json:"timingDecisions"`
	TradeParticipate float32 `json:"tradeParticipation"`
	GameSense        float32 `json:"gameSense"`         // Reads, predictions
	RotationCorrect  float32 `json:"rotationCorrectness"`
}

// ConsistencyScore (15% of total)
// Stability and reliability
type ConsistencyScore struct {
	Score        float32 `json:"score"`
	Stability    float32 `json:"stability"`     // Std dev from avg
	SituationAdapt float32 `json:"situationAdaptability"` // Different scenarios
	Adaptability float32 `json:"adaptability"`  // Map/opponent adjust
	Reliability  float32 `json:"reliability"`   // Consistent execution
}

// Weights for final score calculation
const (
	WeightImpact      = 0.40
	WeightMechanics   = 0.25
	WeightTactics     = 0.20
	WeightConsistency = 0.15
)

// Score level thresholds
const (
	LevelProfessional   = "Professional"   // 90-100
	LevelAdvanced       = "Advanced"       // 80-89
	LevelHighSkilled    = "High Skilled"   // 70-79
	LevelAboveAverage   = "Above Average"  // 60-69
	LevelAverage        = "Average"        // 50-59
	LevelBelowAverage   = "Below Average"  // < 50
)

// CalculateFraggerScore computes the proprietary FRAGGER Score™
func CalculateFraggerScore(
	playerStats *PlayerStats,
	aimStats *AimStats,
	tacticalStats *TacticalStats,
	mentalStats *MentalStats,
) *FraggerScore {
	score := &FraggerScore{}

	// Calculate Impact score
	score.ImpactDetails = calculateImpactScore(playerStats)
	score.Impact = score.ImpactDetails.Score

	// Calculate Mechanics score
	score.MechanicsDetails = calculateMechanicsScore(playerStats, aimStats)
	score.Mechanics = score.MechanicsDetails.Score

	// Calculate Tactics score
	score.TacticsDetails = calculateTacticsScore(playerStats, tacticalStats)
	score.Tactics = score.TacticsDetails.Score

	// Calculate Consistency score
	score.ConsistencyDetails = calculateConsistencyScore(mentalStats)
	score.Consistency = score.ConsistencyDetails.Score

	// Calculate weighted total
	score.Total = score.Impact*WeightImpact +
		score.Mechanics*WeightMechanics +
		score.Tactics*WeightTactics +
		score.Consistency*WeightConsistency

	// Determine level
	score.Level = getScoreLevel(score.Total)

	return score
}

func calculateImpactScore(stats *PlayerStats) ImpactScore {
	impact := ImpactScore{}

	// Round win contribution based on HLTV rating
	impact.RoundWinContrib = normalize(stats.HLTVRating2, 0.5, 1.5) * 100

	// Opening impact from entry kills
	if stats.EntryCount > 0 {
		openingSuccessRate := float32(stats.EntryWinCount) / float32(stats.EntryCount) * 100
		impact.OpeningImpact = normalize(openingSuccessRate, 30, 70) * 100
	}

	// Clutch impact
	totalClutches := stats.TotalClutchWins()
	if totalClutches > 0 {
		impact.ClutchImpact = float32(totalClutches) * 10 // 10 points per clutch won
		if impact.ClutchImpact > 100 {
			impact.ClutchImpact = 100
		}
	}

	// Important round performance from KAST
	impact.ImportantRoundPerf = normalize(stats.KAST, 50, 90) * 100

	// Momentum shift from Impact rating
	impact.MomentumShift = normalize(stats.Impact, 0, 2) * 100

	// Final impact score
	impact.Score = (impact.RoundWinContrib*0.3 +
		impact.OpeningImpact*0.25 +
		impact.ClutchImpact*0.20 +
		impact.ImportantRoundPerf*0.15 +
		impact.MomentumShift*0.10)

	return impact
}

func calculateMechanicsScore(stats *PlayerStats, aim *AimStats) MechanicsScore {
	mech := MechanicsScore{}

	// Aim quality
	if aim != nil {
		mech.AimQuality = (normalize(aim.AccuracyPercent, 15, 45)*40 +
			normalize(aim.FirstBulletAcc, 20, 50)*30 +
			normalize(aim.SprayControlScore, 40, 90)*30)
	} else {
		mech.AimQuality = normalize(stats.HeadshotPercent, 30, 60) * 100
	}

	// Movement quality (approximated from HS% and ADR)
	mech.MovementQuality = normalize(stats.ADR, 60, 100) * 100

	// Utility usage from UtilityDamage
	mech.UtilityUsage = normalize(float32(stats.UtilityDamage), 50, 200) * 100

	// Weapon proficiency (approximated from K/D)
	mech.WeaponProf = normalize(stats.KDRatio, 0.8, 1.5) * 100

	// Final mechanics score
	mech.Score = (mech.AimQuality*0.40 +
		mech.MovementQuality*0.25 +
		mech.UtilityUsage*0.20 +
		mech.WeaponProf*0.15)

	return mech
}

func calculateTacticsScore(stats *PlayerStats, tactical *TacticalStats) TacticsScore {
	tact := TacticsScore{}

	if tactical != nil {
		tact.PositioningQual = normalize(tactical.InfoGatherScore, 20, 80) * 100
		tact.TimingDecisions = normalize(tactical.RotationTiming, 40, 90) * 100
		tact.TradeParticipate = normalize(tactical.TradeSuccessRate, 40, 80) * 100
		tact.GameSense = normalize(tactical.FakeDetectionRate, 30, 80) * 100
		tact.RotationCorrect = normalize(tactical.RotationTiming, 40, 90) * 100
	} else {
		// Fallback to basic stats
		tact.TradeParticipate = normalize(float32(stats.TradeKillCount), 0, 5) * 100
		tact.PositioningQual = normalize(stats.ADR, 60, 100) * 100
		tact.TimingDecisions = 50 // Default
		tact.GameSense = normalize(stats.KAST, 50, 85) * 100
		tact.RotationCorrect = 50 // Default
	}

	// Final tactics score
	tact.Score = (tact.PositioningQual*0.25 +
		tact.TimingDecisions*0.20 +
		tact.TradeParticipate*0.25 +
		tact.GameSense*0.20 +
		tact.RotationCorrect*0.10)

	return tact
}

func calculateConsistencyScore(mental *MentalStats) ConsistencyScore {
	cons := ConsistencyScore{}

	if mental != nil {
		cons.Stability = mental.ConsistencyScore
		cons.SituationAdapt = normalize(mental.ComebackRating, 0.8, 1.3) * 100
		cons.Adaptability = normalize(mental.MomentumScore, 40, 90) * 100
		cons.Reliability = 100 - (mental.RatingStdDev * 200) // Lower std dev = more reliable
		if cons.Reliability < 0 {
			cons.Reliability = 0
		}
	} else {
		cons.Stability = 50
		cons.SituationAdapt = 50
		cons.Adaptability = 50
		cons.Reliability = 50
	}

	// Final consistency score
	cons.Score = (cons.Stability*0.35 +
		cons.SituationAdapt*0.25 +
		cons.Adaptability*0.20 +
		cons.Reliability*0.20)

	return cons
}

func getScoreLevel(score float32) string {
	if score >= 90 {
		return LevelProfessional
	} else if score >= 80 {
		return LevelAdvanced
	} else if score >= 70 {
		return LevelHighSkilled
	} else if score >= 60 {
		return LevelAboveAverage
	} else if score >= 50 {
		return LevelAverage
	}
	return LevelBelowAverage
}

// normalize converts value to 0-1 range
func normalize(value, min, max float32) float32 {
	if value <= min {
		return 0
	}
	if value >= max {
		return 1
	}
	return (value - min) / (max - min)
}
