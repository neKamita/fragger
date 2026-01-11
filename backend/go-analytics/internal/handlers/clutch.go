package handlers

import (
	"net/http"

	"github.com/gin-gonic/gin"

	"fragger-analytics/internal/db"
)

// ClutchHandler handles clutch-related API requests
type ClutchHandler struct {
	clickhouse *db.ClickHouseClient
}

// NewClutchHandler creates a new clutch handler
func NewClutchHandler(ch *db.ClickHouseClient) *ClutchHandler {
	return &ClutchHandler{clickhouse: ch}
}

// ClutchEvent represents a clutch situation
type ClutchEvent struct {
	Round            int    `json:"round"`
	ClutcherSteamID  uint64 `json:"clutcher_steam_id"`
	ClutcherName     string `json:"clutcher_name"`
	ClutcherTeam     string `json:"clutcher_team"`
	OpponentCount    int    `json:"opponent_count"` // 1-5
	HasWon           bool   `json:"has_won"`
	ClutcherSurvived bool   `json:"clutcher_survived"`
	KillCount        int    `json:"kill_count"`
}

// ClutchStats represents aggregated clutch statistics
type ClutchStats struct {
	PlayerSteamID   uint64  `json:"steam_id"`
	PlayerName      string  `json:"player_name"`
	Total1v1        int     `json:"total_1v1"`
	Total1v2        int     `json:"total_1v2"`
	Total1v3        int     `json:"total_1v3"`
	Total1v4        int     `json:"total_1v4"`
	Total1v5        int     `json:"total_1v5"`
	Won1v1          int     `json:"won_1v1"`
	Won1v2          int     `json:"won_1v2"`
	Won1v3          int     `json:"won_1v3"`
	Won1v4          int     `json:"won_1v4"`
	Won1v5          int     `json:"won_1v5"`
	WinRate         float64 `json:"win_rate"`
	TotalClutches   int     `json:"total_clutches"`
	TotalWins       int     `json:"total_wins"`
}

// GetMatchClutches returns all clutch situations in a match
func (h *ClutchHandler) GetMatchClutches(c *gin.Context) {
	matchID := c.Param("matchId")
	if matchID == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "matchId required"})
		return
	}

	query := `
		SELECT round, clutcher_steam_id, clutcher_name, clutcher_team,
		       opponent_count, has_won, clutcher_survived, clutcher_kill_count
		FROM fragger.clutch_events
		WHERE match_id = ?
		ORDER BY round
	`

	rows, err := h.clickhouse.Conn().Query(c, query, matchID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	defer rows.Close()

	var clutches []ClutchEvent
	for rows.Next() {
		var cl ClutchEvent
		var hasWon, survived uint8
		err := rows.Scan(&cl.Round, &cl.ClutcherSteamID, &cl.ClutcherName, &cl.ClutcherTeam,
			&cl.OpponentCount, &hasWon, &survived, &cl.KillCount)
		if err != nil {
			continue
		}
		cl.HasWon = hasWon == 1
		cl.ClutcherSurvived = survived == 1
		clutches = append(clutches, cl)
	}

	c.JSON(http.StatusOK, gin.H{
		"match_id": matchID,
		"clutches": clutches,
		"count":    len(clutches),
	})
}

// GetPlayerClutchStats returns clutch statistics for a player
func (h *ClutchHandler) GetPlayerClutchStats(c *gin.Context) {
	steamID := c.Param("steamId")
	if steamID == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "steamId required"})
		return
	}

	query := `
		SELECT
			clutcher_steam_id,
			any(clutcher_name) as name,
			countIf(opponent_count = 1) as total_1v1,
			countIf(opponent_count = 2) as total_1v2,
			countIf(opponent_count = 3) as total_1v3,
			countIf(opponent_count = 4) as total_1v4,
			countIf(opponent_count = 5) as total_1v5,
			countIf(opponent_count = 1 AND has_won = 1) as won_1v1,
			countIf(opponent_count = 2 AND has_won = 1) as won_1v2,
			countIf(opponent_count = 3 AND has_won = 1) as won_1v3,
			countIf(opponent_count = 4 AND has_won = 1) as won_1v4,
			countIf(opponent_count = 5 AND has_won = 1) as won_1v5,
			count(*) as total,
			countIf(has_won = 1) as wins
		FROM fragger.clutch_events
		WHERE clutcher_steam_id = ?
		GROUP BY clutcher_steam_id
	`

	var stats ClutchStats
	row := h.clickhouse.Conn().QueryRow(c, query, steamID)
	var total, wins int
	err := row.Scan(&stats.PlayerSteamID, &stats.PlayerName,
		&stats.Total1v1, &stats.Total1v2, &stats.Total1v3, &stats.Total1v4, &stats.Total1v5,
		&stats.Won1v1, &stats.Won1v2, &stats.Won1v3, &stats.Won1v4, &stats.Won1v5,
		&total, &wins)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "player not found"})
		return
	}

	stats.TotalClutches = total
	stats.TotalWins = wins
	if total > 0 {
		stats.WinRate = float64(wins) / float64(total) * 100
	}

	c.JSON(http.StatusOK, stats)
}
