package stats

// RoleType represents a player's detected role
type RoleType string

const (
	RoleEntryFragger RoleType = "Entry Fragger"
	RoleAWPer        RoleType = "AWPer"
	RoleSupport      RoleType = "Support"
	RoleLurker       RoleType = "Lurker"
	RoleIGL          RoleType = "IGL"
	RoleAnchor       RoleType = "Anchor"
	RoleFlexible     RoleType = "Flexible"
)

// PlayerRole contains detected role with confidence and effectiveness
// Based on brain.md lines 889-941
type PlayerRole struct {
	PrimaryRole      RoleType    `json:"primaryRole"`
	SecondaryRole    RoleType    `json:"secondaryRole"`
	RoleProbability  float32     `json:"roleProbability"`  // 0-100 confidence
	RoleEffectiveness float32    `json:"roleEffectiveness"` // 0-100 how well they play the role

	// Role probabilities for radar chart
	RoleProbabilities map[RoleType]float32 `json:"roleProbabilities"`

	// Role-specific recommendations
	Strengths        []string  `json:"strengths"`
	Improvements     []string  `json:"improvements"`
}

// RoleIndicators contains metrics used for role detection
type RoleIndicators struct {
	// Entry Fragger indicators
	OpeningDuelRate      float32 `json:"openingDuelRate"`
	OpeningKillRate      float32 `json:"openingKillRate"`
	FirstToBombsite      float32 `json:"firstToBombsite"`
	AggressionScore      float32 `json:"aggressionScore"`

	// AWPer indicators
	AWPUsagePercent      float32 `json:"awpUsagePercent"`
	AWPKillsPercent      float32 `json:"awpKillsPercent"`
	PassivePositioning   float32 `json:"passivePositioning"`
	AWPImpactPerKill     float32 `json:"awpImpactPerKill"`

	// Support indicators
	FlashAssistRate      float32 `json:"flashAssistRate"`
	UtilityPerRound      float32 `json:"utilityPerRound"`
	TradeKillRate        float32 `json:"tradeKillRate"`
	DropsGiven           int     `json:"dropsGiven"`

	// Lurker indicators
	SoloKillPercent      float32 `json:"soloKillPercent"`
	DistanceFromTeam     float32 `json:"avgDistanceFromTeam"`
	LateRoundKills       float32 `json:"lateRoundKillPercent"`
	FlankingKills        float32 `json:"flankingKillPercent"`

	// IGL indicators (approximated)
	TacticalSuccessRate  float32 `json:"tacticalSuccessRate"`
	StrategicPositioning float32 `json:"strategicPositioning"`

	// Anchor indicators (CT)
	SiteHoldSuccessRate  float32 `json:"siteHoldSuccessRate"`
	RetakeParticipation  float32 `json:"retakeParticipation"`
	LateRotationPref     float32 `json:"lateRotationPreference"`
}

// DetectRole determines player role based on statistical indicators
func DetectRole(stats *PlayerStats, indicators *RoleIndicators) *PlayerRole {
	role := &PlayerRole{
		RoleProbabilities: make(map[RoleType]float32),
	}

	// Calculate probabilities for each role
	role.RoleProbabilities[RoleEntryFragger] = calculateEntryProb(indicators)
	role.RoleProbabilities[RoleAWPer] = calculateAWPerProb(indicators)
	role.RoleProbabilities[RoleSupport] = calculateSupportProb(indicators)
	role.RoleProbabilities[RoleLurker] = calculateLurkerProb(indicators)
	role.RoleProbabilities[RoleIGL] = calculateIGLProb(indicators, stats)
	role.RoleProbabilities[RoleAnchor] = calculateAnchorProb(indicators)

	// Find primary and secondary roles
	var maxProb, secondProb float32
	for roleType, prob := range role.RoleProbabilities {
		if prob > maxProb {
			secondProb = maxProb
			role.SecondaryRole = role.PrimaryRole
			maxProb = prob
			role.PrimaryRole = roleType
		} else if prob > secondProb {
			secondProb = prob
			role.SecondaryRole = roleType
		}
	}

	role.RoleProbability = maxProb

	// Calculate effectiveness in primary role
	role.RoleEffectiveness = calculateEffectiveness(role.PrimaryRole, stats, indicators)

	// Generate recommendations
	generateRecommendations(role, stats, indicators)

	return role
}

func calculateEntryProb(ind *RoleIndicators) float32 {
	if ind == nil {
		return 0
	}
	score := ind.OpeningDuelRate*0.35 +
		ind.OpeningKillRate*0.30 +
		ind.FirstToBombsite*0.20 +
		ind.AggressionScore*0.15
	return clamp(score, 0, 100)
}

func calculateAWPerProb(ind *RoleIndicators) float32 {
	if ind == nil {
		return 0
	}
	score := ind.AWPUsagePercent*0.40 +
		ind.AWPKillsPercent*0.30 +
		ind.PassivePositioning*0.20 +
		ind.AWPImpactPerKill*0.10
	return clamp(score, 0, 100)
}

func calculateSupportProb(ind *RoleIndicators) float32 {
	if ind == nil {
		return 0
	}
	score := ind.FlashAssistRate*0.30 +
		ind.UtilityPerRound*0.25 +
		ind.TradeKillRate*0.25 +
		float32(ind.DropsGiven)*5 // 5 points per drop
	return clamp(score, 0, 100)
}

func calculateLurkerProb(ind *RoleIndicators) float32 {
	if ind == nil {
		return 0
	}
	score := ind.SoloKillPercent*0.30 +
		ind.DistanceFromTeam*0.25 +
		ind.LateRoundKills*0.25 +
		ind.FlankingKills*0.20
	return clamp(score, 0, 100)
}

func calculateIGLProb(ind *RoleIndicators, stats *PlayerStats) float32 {
	if ind == nil || stats == nil {
		return 0
	}
	// IGL often has lower personal stats but high tactical value
	tacticalScore := ind.TacticalSuccessRate * 0.5
	strategicScore := ind.StrategicPositioning * 0.3
	// Lower KAST can indicate IGL sacrifice for team
	sacrificeIndicator := (100 - stats.KAST) * 0.2
	return clamp(tacticalScore+strategicScore+sacrificeIndicator, 0, 100)
}

func calculateAnchorProb(ind *RoleIndicators) float32 {
	if ind == nil {
		return 0
	}
	score := ind.SiteHoldSuccessRate*0.40 +
		ind.RetakeParticipation*0.30 +
		ind.LateRotationPref*0.30
	return clamp(score, 0, 100)
}

func calculateEffectiveness(role RoleType, stats *PlayerStats, ind *RoleIndicators) float32 {
	if stats == nil {
		return 50
	}

	baseRating := stats.HLTVRating2 * 50 // 0-100 scale from rating

	switch role {
	case RoleEntryFragger:
		if ind != nil {
			return clamp(baseRating+ind.OpeningKillRate*0.5, 0, 100)
		}
	case RoleAWPer:
		if ind != nil {
			return clamp(baseRating+ind.AWPKillsPercent*0.3, 0, 100)
		}
	case RoleSupport:
		if ind != nil {
			return clamp(baseRating+ind.FlashAssistRate*0.4, 0, 100)
		}
	}

	return clamp(baseRating, 0, 100)
}

func generateRecommendations(role *PlayerRole, stats *PlayerStats, ind *RoleIndicators) {
	role.Strengths = []string{}
	role.Improvements = []string{}

	if stats == nil {
		return
	}

	// Add role-specific strengths/improvements
	switch role.PrimaryRole {
	case RoleEntryFragger:
		if stats.EntryKillSuccessRate > 50 {
			role.Strengths = append(role.Strengths, "Strong opening duels")
		} else {
			role.Improvements = append(role.Improvements, "Improve entry timing")
		}
	case RoleAWPer:
		if stats.HeadshotPercent < 30 { // AWPers have low HS%
			role.Strengths = append(role.Strengths, "Consistent AWP performance")
		}
	case RoleSupport:
		if ind != nil && ind.FlashAssistRate > 50 {
			role.Strengths = append(role.Strengths, "Excellent flash utilization")
		}
	}

	// General improvements
	if stats.KAST < 65 {
		role.Improvements = append(role.Improvements, "Focus on round contribution")
	}
}
