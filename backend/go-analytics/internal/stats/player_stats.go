package stats

import (
	"math"
)

// PlayerStats contains comprehensive player statistics
type PlayerStats struct {
	SteamID64 uint64 `json:"steamId"`
	Name      string `json:"name"`

	// Basic stats
	KillCount   int `json:"killCount"`
	DeathCount  int `json:"deathCount"`
	AssistCount int `json:"assistCount"`

	// Damage
	HealthDamage  int `json:"healthDamage"`
	ArmorDamage   int `json:"armorDamage"`
	UtilityDamage int `json:"utilityDamage"`

	// Advanced stats
	HeadshotCount   int     `json:"headshotCount"`
	HeadshotPercent float32 `json:"headshotPercent"`
	ADR             float32 `json:"averageDamagePerRound"`
	KPR             float32 `json:"averageKillPerRound"`
	DPR             float32 `json:"averageDeathPerRound"`
	KAST            float32 `json:"kast"`
	KDRatio         float32 `json:"killDeathRatio"`

	// HLTV Ratings
	HLTVRating  float32 `json:"hltvRating"`
	HLTVRating2 float32 `json:"hltvRating2"`
	HLTVRating3 float32 `json:"hltvRating3"` // NEW: Rating 3.0 with Round Swing
	Impact      float32 `json:"impact"`

	// Trade kills
	TradeKillCount      int `json:"tradeKillCount"`
	TradeDeathCount     int `json:"tradeDeathCount"`
	FirstTradeKillCount int `json:"firstTradeKillCount"`

	// Entry frags
	FirstKillCount       int     `json:"firstKillCount"`
	FirstDeathCount      int     `json:"firstDeathCount"`
	EntryCount           int     `json:"entryCount"`           // Total entry duel situations
	EntryWinCount        int     `json:"entryWinCount"`        // Entry duels won
	EntryKillSuccessRate float32 `json:"entryKillSuccessRate"` // Entry success percentage

	// Multi-kills
	OneKillCount   int `json:"oneKillCount"`
	TwoKillCount   int `json:"twoKillCount"`
	ThreeKillCount int `json:"threeKillCount"`
	FourKillCount  int `json:"fourKillCount"`
	FiveKillCount  int `json:"fiveKillCount"`

	// Clutches (1vX)
	Vs1Count    int `json:"vs1Count"`
	Vs1WonCount int `json:"vs1WonCount"`
	Vs2Count    int `json:"vs2Count"`
	Vs2WonCount int `json:"vs2WonCount"`
	Vs3Count    int `json:"vs3Count"`
	Vs3WonCount int `json:"vs3WonCount"`
	Vs4Count    int `json:"vs4Count"`
	Vs4WonCount int `json:"vs4WonCount"`
	Vs5Count    int `json:"vs5Count"`
	Vs5WonCount int `json:"vs5WonCount"`

	// Bomb
	BombPlantedCount int `json:"bombPlantedCount"`
	BombDefusedCount int `json:"bombDefusedCount"`

	// Utility
	FlashAssists int `json:"flashAssists"`

	// Economy
	TotalMoneySpent int     `json:"totalMoneySpent"`
	EquipmentValue  int     `json:"equipmentValue"`
	EcoKills        int     `json:"ecoKills"`
	AntiEcoKills    int     `json:"antiEcoKills"`

	// Meta
	RoundCount int `json:"roundCount"`
	Score      int `json:"score"`
	MVPCount   int `json:"mvpCount"`

	// Special kills (from cs-demo-manager reference)
	CollateralKillCount int `json:"collateralKillCount"` // Double kills with one bullet
	WallbangKillCount   int `json:"wallbangKillCount"`   // Kills through walls
	NoScopeKillCount    int `json:"noScopeKillCount"`    // AWP/Scout noscope kills
	SmokeKillCount      int `json:"smokeKillCount"`      // Kills through smoke
	BlindKillCount      int `json:"blindKillCount"`      // Kills while flashed

	// Hostage mode
	HostageRescuedCount int `json:"hostageRescuedCount"`

	// First trade death
	FirstTradeDeathCount int `json:"firstTradeDeathCount"`
}

// CalculateRatings computes HLTV ratings from raw stats
func (s *PlayerStats) CalculateRatings() {
	if s.RoundCount == 0 {
		return
	}

	rounds := float32(s.RoundCount)

	// Kill/Death ratio
	if s.DeathCount > 0 {
		s.KDRatio = float32(s.KillCount) / float32(s.DeathCount)
	} else {
		s.KDRatio = float32(s.KillCount)
	}

	// Per-round averages
	s.KPR = float32(s.KillCount) / rounds
	s.DPR = float32(s.DeathCount) / rounds
	s.ADR = float32(s.HealthDamage) / rounds

	// Headshot percentage
	if s.KillCount > 0 {
		s.HeadshotPercent = float32(s.HeadshotCount) / float32(s.KillCount) * 100
	}

	// Impact rating (HLTV formula)
	// 2.13*KPR + 0.42*APR - 0.41
	apr := float32(s.AssistCount) / rounds
	s.Impact = 2.13*s.KPR + 0.42*apr - 0.41

	// HLTV Rating 2.0
	// 0.0073*KAST + 0.3591*KPR - 0.5329*DPR + 0.2372*Impact + 0.0032*ADR + 0.1587
	s.HLTVRating2 = 0.0073*s.KAST + 0.3591*s.KPR - 0.5329*s.DPR + 0.2372*s.Impact + 0.0032*s.ADR + 0.1587
	if s.HLTVRating2 < 0 {
		s.HLTVRating2 = 0
	}

	// HLTV Rating 1.0
	// (KillRating + 0.7*SurvivalRating + RoundsWithMultiKillsRating) / 2.7
	killRating := s.KPR / 0.679
	survivalRating := (rounds - float32(s.DeathCount)) / rounds / 0.317
	multiKillRating := (float32(s.OneKillCount) + 4*float32(s.TwoKillCount) + 9*float32(s.ThreeKillCount) + 16*float32(s.FourKillCount) + 25*float32(s.FiveKillCount)) / rounds / 1.277
	s.HLTVRating = (killRating + 0.7*survivalRating + multiKillRating) / 2.7
}

// ClutchWinRate returns win rate for 1vX clutches
func (s *PlayerStats) ClutchWinRate(opponents int) float32 {
	var total, won int
	switch opponents {
	case 1:
		total, won = s.Vs1Count, s.Vs1WonCount
	case 2:
		total, won = s.Vs2Count, s.Vs2WonCount
	case 3:
		total, won = s.Vs3Count, s.Vs3WonCount
	case 4:
		total, won = s.Vs4Count, s.Vs4WonCount
	case 5:
		total, won = s.Vs5Count, s.Vs5WonCount
	}
	if total == 0 {
		return 0
	}
	return float32(won) / float32(total) * 100
}

// TotalClutchAttempts returns sum of all clutch situations
func (s *PlayerStats) TotalClutchAttempts() int {
	return s.Vs1Count + s.Vs2Count + s.Vs3Count + s.Vs4Count + s.Vs5Count
}

// TotalClutchWins returns sum of all won clutches
func (s *PlayerStats) TotalClutchWins() int {
	return s.Vs1WonCount + s.Vs2WonCount + s.Vs3WonCount + s.Vs4WonCount + s.Vs5WonCount
}

// RoundFloat rounds a float to specified decimal places
func RoundFloat(val float32, precision int) float32 {
	ratio := math.Pow(10, float64(precision))
	return float32(math.Round(float64(val)*ratio) / ratio)
}
