package handlers

import (
	"net/http"
	"strconv"

	"fragger-analytics/internal/db"
	"fragger-analytics/internal/stats"

	"github.com/gin-gonic/gin"
)

// AimHandler handles aim and mechanics statistics endpoints
type AimHandler struct {
	ch *db.ClickHouseClient
}

// NewAimHandler creates a new aim handler
func NewAimHandler(ch *db.ClickHouseClient) *AimHandler {
	return &AimHandler{ch: ch}
}

// GetPlayerAimStats returns aim statistics for a player
// GET /api/v1/players/:steamId/aim
func (h *AimHandler) GetPlayerAimStats(c *gin.Context) {
	steamIdStr := c.Param("steamId")
	matchId := c.Query("matchId") // optional filter

	steamId, err := strconv.ParseUint(steamIdStr, 10, 64)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid steamId"})
		return
	}

	// Check DB availability
	if h.ch == nil {
		c.JSON(http.StatusServiceUnavailable, gin.H{"error": "database unavailable"})
		return
	}

	// Load from database
	aimStats, err := h.ch.GetPlayerAimStats(c.Request.Context(), steamId, matchId)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	// Map to response format
	response := &stats.AimStats{
		TotalShots:          aimStats.TotalShots,
		TotalHits:           aimStats.TotalHits,
		AccuracyPercent:     aimStats.AccuracyPercent,
		HeadshotAccuracy:    aimStats.HeadshotPercent,
		AverageReactionTime: aimStats.AvgReactionTime,
		TimeToKill:          aimStats.AvgTimeToKill,
	}

	c.JSON(http.StatusOK, gin.H{
		"steamId": steamIdStr,
		"matchId": matchId,
		"stats":   response,
	})
}

// GetPlayerTacticalStats returns tactical awareness statistics
// GET /api/v1/players/:steamId/tactical
func (h *AimHandler) GetPlayerTacticalStats(c *gin.Context) {
	steamId := c.Param("steamId")

	// TODO: Load from database
	tacticalStats := &stats.TacticalStats{
		TradeOpportunities: 25,
		SuccessfulTrades:   18,
		TradeSuccessRate:   72.0,
		AvgTradeTime:       1200,
		TeammatesUsedAsBait: 5,
		BaitRating:         0.35,
		FlashAssists:       12,
		TradesForTeam:      15,
		DropsGiven:         8,
		RefragCount:        10,
		SupportScore:       68.0,
		EnemiesSpotted:     30,
		SpottingAssists:    12,
		InfoGatherScore:    40.0,
		CorrectRotations:   18,
		RotationAttempts:   22,
		RotationTiming:     81.8,
		FakesIgnored:       8,
		FakesFeltFor:       3,
		FakeDetectionRate:  72.7,
	}

	c.JSON(http.StatusOK, gin.H{
		"steamId": steamId,
		"stats":   tacticalStats,
	})
}

// GetWeaponAccuracy returns per-weapon accuracy breakdown
// GET /api/v1/players/:steamId/accuracy
func (h *AimHandler) GetWeaponAccuracy(c *gin.Context) {
	steamIdStr := c.Param("steamId")

	steamId, err := strconv.ParseUint(steamIdStr, 10, 64)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid steamId"})
		return
	}

	if h.ch == nil {
		c.JSON(http.StatusServiceUnavailable, gin.H{"error": "database unavailable"})
		return
	}

	weapons, err := h.ch.GetWeaponAccuracy(c.Request.Context(), steamId)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	// Map to response format
	var result []WeaponAccuracyData
	for _, w := range weapons {
		result = append(result, WeaponAccuracyData{
			Weapon:    w.Weapon,
			Shots:     w.Shots,
			Hits:      w.Hits,
			Headshots: w.Headshots,
			Accuracy:  w.Accuracy,
			HSPercent: w.HSPercent,
		})
	}

	c.JSON(http.StatusOK, gin.H{
		"steamId": steamIdStr,
		"weapons": result,
	})
}

// WeaponAccuracyData represents accuracy data for a specific weapon
type WeaponAccuracyData struct {
	Weapon    string  `json:"weapon"`
	Shots     int     `json:"shots"`
	Hits      int     `json:"hits"`
	Headshots int     `json:"headshots"`
	Accuracy  float32 `json:"accuracy"`
	HSPercent float32 `json:"hsPercent"`
}
