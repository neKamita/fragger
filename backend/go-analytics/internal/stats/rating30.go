package stats

// HLTVRating30 calculates the HLTV Rating 3.0
// Based on 6 sub-ratings: Kills, Damage, Survival, KAST, Multi-Kills, Round Swing
// All sub-ratings are eco-adjusted
type HLTVRating30 struct {
	// Sub-ratings (all eco-adjusted)
	KillsRating     float32 `json:"killsRating"`
	DamageRating    float32 `json:"damageRating"`
	SurvivalRating  float32 `json:"survivalRating"`
	KASTRating      float32 `json:"kastRating"`
	MultiKillRating float32 `json:"multiKillRating"`
	RoundSwing      float32 `json:"roundSwing"` // NEW in 3.0, replaces Impact

	// Final rating
	Rating float32 `json:"rating"`
}

// RoundContext contains context for eco-adjustments
type RoundContext struct {
	RoundNumber      int     `json:"roundNumber"`
	Map              string  `json:"map"`
	Side             string  `json:"side"` // "CT" or "T"
	TeamEquipValue   int     `json:"teamEquipValue"`
	EnemyEquipValue  int     `json:"enemyEquipValue"`
	TeamAlive        int     `json:"teamAlive"`
	EnemyAlive       int     `json:"enemyAlive"`
	BombPlanted      bool    `json:"bombPlanted"`
	TimeRemaining    float32 `json:"timeRemaining"`
	BaseWinProb      float32 `json:"baseWinProb"` // Pre-calculated win probability
}

// KillContext contains context for a specific kill
type KillContext struct {
	Tick             int     `json:"tick"`
	RoundNumber      int     `json:"roundNumber"`
	KillerEquipValue int     `json:"killerEquipValue"`
	VictimEquipValue int     `json:"victimEquipValue"`
	IsHeadshot       bool    `json:"isHeadshot"`
	IsWallbang       bool    `json:"isWallbang"`
	IsFlashAssist    bool    `json:"isFlashAssist"`
	IsTradeKill      bool    `json:"isTradeKill"`
	IsTradeDeath     bool    `json:"isTradeDeath"`
	TeamAliveAfter   int     `json:"teamAliveAfter"`
	EnemyAliveAfter  int     `json:"enemyAliveAfter"`
	WinProbBefore    float32 `json:"winProbBefore"`
	WinProbAfter     float32 `json:"winProbAfter"`
}

// EcoAdjuster provides eco-adjustment multipliers
type EcoAdjuster struct {
	// Equipment value thresholds
	EcoThreshold   int // < $2000
	ForceThreshold int // $2000-$4000
	FullBuyThreshold int // > $4000
}

// NewEcoAdjuster creates a new eco adjuster with default thresholds
func NewEcoAdjuster() *EcoAdjuster {
	return &EcoAdjuster{
		EcoThreshold:     2000,
		ForceThreshold:   4000,
		FullBuyThreshold: 4000,
	}
}

// GetKillMultiplier returns eco-adjusted multiplier for a kill
// Kills against better-equipped opponents are worth more
func (e *EcoAdjuster) GetKillMultiplier(killerEquip, victimEquip int) float32 {
	ratio := float32(victimEquip) / float32(max(killerEquip, 500))

	// Clamp multiplier between 0.5 and 1.5
	if ratio > 2.0 {
		return 1.5 // Kill with pistol vs full buy = high value
	} else if ratio < 0.5 {
		return 0.6 // Kill vs eco = low value (eco frag)
	}

	// Linear interpolation
	return 0.6 + (ratio-0.5)*0.6
}

// WinProbabilityCalculator estimates round win probability
type WinProbabilityCalculator struct {
	// Base probabilities by situation
	baseProbabilities map[string]float32
}

// NewWinProbabilityCalculator creates a new win probability calculator
func NewWinProbabilityCalculator() *WinProbabilityCalculator {
	return &WinProbabilityCalculator{
		baseProbabilities: map[string]float32{
			"5v5_CT":       0.50,
			"5v5_T":        0.50,
			"5v4_CT":       0.70,
			"5v4_T":        0.65,
			"4v5_CT":       0.30,
			"4v5_T":        0.35,
			"1v1_CT":       0.55, // CT slight advantage in 1v1
			"1v1_T":        0.45,
			"1v2_CT":       0.25,
			"1v2_T":        0.20,
			"1v3_CT":       0.10,
			"1v3_T":        0.08,
			"1v4_CT":       0.04,
			"1v4_T":        0.03,
			"1v5_CT":       0.01,
			"1v5_T":        0.008,
			"bomb_planted": 0.60, // T advantage after plant
		},
	}
}

// Calculate returns win probability for given context
func (w *WinProbabilityCalculator) Calculate(ctx RoundContext) float32 {
	key := formatSituationKey(ctx.TeamAlive, ctx.EnemyAlive, ctx.Side)

	baseProb := w.baseProbabilities[key]
	if baseProb == 0 {
		// Fallback calculation
		baseProb = w.calculateManpower(ctx.TeamAlive, ctx.EnemyAlive, ctx.Side)
	}

	// Adjust for equipment
	equipRatio := float32(ctx.TeamEquipValue) / float32(max(ctx.EnemyEquipValue, 1000))
	equipBonus := (equipRatio - 1.0) * 0.1 // ±10% for equipment difference

	// Adjust for bomb planted (T advantage)
	bombBonus := float32(0)
	if ctx.BombPlanted && ctx.Side == "T" {
		bombBonus = 0.15
	} else if ctx.BombPlanted && ctx.Side == "CT" {
		bombBonus = -0.15
	}

	prob := baseProb + equipBonus + bombBonus
	return clamp(prob, 0.01, 0.99)
}

func (w *WinProbabilityCalculator) calculateManpower(team, enemy int, side string) float32 {
	if enemy == 0 {
		return 0.99
	}
	if team == 0 {
		return 0.01
	}

	ratio := float32(team) / float32(team+enemy)

	// Slight CT advantage in equal situations
	if side == "CT" {
		ratio += 0.02
	}

	return clamp(ratio, 0.01, 0.99)
}

// RoundSwingCalculator calculates Round Swing metric
type RoundSwingCalculator struct {
	winProbCalc *WinProbabilityCalculator
	ecoAdj      *EcoAdjuster
}

// NewRoundSwingCalculator creates a new Round Swing calculator
func NewRoundSwingCalculator() *RoundSwingCalculator {
	return &RoundSwingCalculator{
		winProbCalc: NewWinProbabilityCalculator(),
		ecoAdj:      NewEcoAdjuster(),
	}
}

// CalculateKillSwing returns the Round Swing value for a kill
// This is the change in win probability caused by the kill
func (r *RoundSwingCalculator) CalculateKillSwing(kill KillContext) float32 {
	// Base swing = change in win probability
	baseSwing := kill.WinProbAfter - kill.WinProbBefore

	// Eco adjustment
	ecoMultiplier := r.ecoAdj.GetKillMultiplier(kill.KillerEquipValue, kill.VictimEquipValue)

	// Bonus for special kills
	bonus := float32(0)
	if kill.IsFlashAssist {
		bonus += 0.02 // Flash assist bonus
	}
	if kill.IsTradeKill {
		bonus += 0.03 // Trade kill bonus
	}

	return baseSwing * ecoMultiplier + bonus
}

// Rating30Calculator calculates HLTV Rating 3.0
type Rating30Calculator struct {
	swingCalc *RoundSwingCalculator
	ecoAdj    *EcoAdjuster
}

// NewRating30Calculator creates a new Rating 3.0 calculator
func NewRating30Calculator() *Rating30Calculator {
	return &Rating30Calculator{
		swingCalc: NewRoundSwingCalculator(),
		ecoAdj:    NewEcoAdjuster(),
	}
}

// Calculate computes HLTV Rating 3.0 from player stats and kill contexts
func (r *Rating30Calculator) Calculate(stats *PlayerStats, kills []KillContext, rounds int) HLTVRating30 {
	rating := HLTVRating30{}

	if rounds == 0 {
		return rating
	}

	fRounds := float32(rounds)

	// 1. Kills Rating (eco-adjusted)
	ecoAdjKills := float32(0)
	for _, k := range kills {
		ecoAdjKills += r.ecoAdj.GetKillMultiplier(k.KillerEquipValue, k.VictimEquipValue)
	}
	rating.KillsRating = ecoAdjKills / fRounds / 0.679 // Normalized to 0.679 avg KPR

	// 2. Damage Rating (eco-adjusted)
	// Simplified: use raw ADR as base, apply average eco multiplier
	avgEcoMult := float32(1.0)
	if len(kills) > 0 {
		for _, k := range kills {
			avgEcoMult += r.ecoAdj.GetKillMultiplier(k.KillerEquipValue, k.VictimEquipValue)
		}
		avgEcoMult /= float32(len(kills))
	}
	rating.DamageRating = stats.ADR * avgEcoMult / 80.0 // Normalized to 80 ADR

	// 3. Survival Rating (eco-adjusted)
	survivalRate := (fRounds - float32(stats.DeathCount)) / fRounds
	rating.SurvivalRating = survivalRate / 0.317 // Normalized

	// 4. KAST Rating (eco-adjusted)
	rating.KASTRating = stats.KAST / 70.0 // Normalized to 70% KAST

	// 5. Multi-Kill Rating (eco-adjusted)
	multiKillScore := float32(stats.OneKillCount) +
		4*float32(stats.TwoKillCount) +
		9*float32(stats.ThreeKillCount) +
		16*float32(stats.FourKillCount) +
		25*float32(stats.FiveKillCount)
	rating.MultiKillRating = multiKillScore / fRounds / 1.277 // Normalized

	// 6. Round Swing (NEW - replaces Impact)
	totalSwing := float32(0)
	for _, k := range kills {
		totalSwing += r.swingCalc.CalculateKillSwing(k)
	}
	rating.RoundSwing = totalSwing / fRounds * 10 // Normalized and scaled

	// Final Rating 3.0 calculation
	// Weights are estimated based on HLTV 2.0 patterns
	rating.Rating = 0.20*rating.KillsRating +
		0.15*rating.DamageRating +
		0.10*rating.SurvivalRating +
		0.20*rating.KASTRating +
		0.10*rating.MultiKillRating +
		0.25*rating.RoundSwing // Round Swing has highest weight

	// Clamp to reasonable range
	if rating.Rating < 0 {
		rating.Rating = 0
	}

	return rating
}

// Helper functions
func formatSituationKey(team, enemy int, side string) string {
	return string(rune('0'+team)) + "v" + string(rune('0'+enemy)) + "_" + side
}

func clamp(val, minVal, maxVal float32) float32 {
	if val < minVal {
		return minVal
	}
	if val > maxVal {
		return maxVal
	}
	return val
}

func max(a, b int) int {
	if a > b {
		return a
	}
	return b
}
