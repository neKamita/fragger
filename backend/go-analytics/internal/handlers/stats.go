package handlers

import (
	"net/http"
	"strconv"

	"fragger-analytics/internal/db"
	"fragger-analytics/internal/stats"

	"github.com/gin-gonic/gin"
)

// StatsHandler handles player statistics endpoints
type StatsHandler struct {
	ch *db.ClickHouseClient
}

// NewStatsHandler creates a new stats handler
func NewStatsHandler(ch *db.ClickHouseClient) *StatsHandler {
	return &StatsHandler{ch: ch}
}

// GetPlayerMatchStats returns player stats for a specific match
// GET /api/v1/matches/:matchId/players/:steamId/stats
func (h *StatsHandler) GetPlayerMatchStats(c *gin.Context) {
	matchId := c.Param("matchId")
	steamId := c.Param("steamId")

	// TODO: Load from database
	playerStats := &stats.PlayerStats{
		SteamID64:       parseSteamID(steamId),
		Name:            "Player",
		KillCount:       0,
		DeathCount:      0,
		AssistCount:     0,
		RoundCount:      0,
	}

	// Calculate ratings
	playerStats.CalculateRatings()

	c.JSON(http.StatusOK, gin.H{
		"matchId": matchId,
		"stats":   playerStats,
	})
}

// GetPlayerCareer returns career stats for a player
// GET /api/v1/players/:steamId/career
func (h *StatsHandler) GetPlayerCareer(c *gin.Context) {
	steamId := c.Param("steamId")

	// TODO: Aggregate from database
	careerStats := &CareerStats{
		SteamID64:       parseSteamID(steamId),
		TotalMatches:    0,
		TotalRounds:     0,
		TotalKills:      0,
		TotalDeaths:     0,
		TotalAssists:    0,
		AverageADR:      0,
		AverageKAST:     0,
		AverageRating:   0,
		BestRating:      0,
		TotalClutchWins: 0,
		TotalAces:       0,
	}

	c.JSON(http.StatusOK, gin.H{
		"career": careerStats,
	})
}

// GetPlayerRatingHistory returns rating history
// GET /api/v1/players/:steamId/rating-history
func (h *StatsHandler) GetPlayerRatingHistory(c *gin.Context) {
	steamId := c.Param("steamId")
	limit := c.DefaultQuery("limit", "20")

	// TODO: Load from database
	history := []RatingPoint{}

	c.JSON(http.StatusOK, gin.H{
		"steamId": steamId,
		"limit":   limit,
		"history": history,
	})
}

// CareerStats represents aggregated career statistics
type CareerStats struct {
	SteamID64       uint64  `json:"steamId"`
	TotalMatches    int     `json:"totalMatches"`
	TotalRounds     int     `json:"totalRounds"`
	TotalKills      int     `json:"totalKills"`
	TotalDeaths     int     `json:"totalDeaths"`
	TotalAssists    int     `json:"totalAssists"`
	AverageADR      float32 `json:"averageAdr"`
	AverageKAST     float32 `json:"averageKast"`
	AverageRating   float32 `json:"averageRating"`
	BestRating      float32 `json:"bestRating"`
	TotalClutchWins int     `json:"totalClutchWins"`
	TotalAces       int     `json:"totalAces"`
}

// RatingPoint represents a single rating data point
type RatingPoint struct {
	MatchID   string  `json:"matchId"`
	Date      string  `json:"date"`
	Map       string  `json:"map"`
	Rating    float32 `json:"rating"`
	Kills     int     `json:"kills"`
	Deaths    int     `json:"deaths"`
}

func parseSteamID(s string) uint64 {
	id, err := strconv.ParseUint(s, 10, 64)
	if err != nil {
		return 0
	}
	return id
}
