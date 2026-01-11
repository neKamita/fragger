package handlers

import (
	"net/http"
	"strconv"

	"go-match/internal/db"

	"github.com/gin-gonic/gin"
)

// MatchHandler handles match-related API requests
type MatchHandler struct {
	pg *db.PostgresClient
}

// NewMatchHandler creates a new handler
func NewMatchHandler(pg *db.PostgresClient) *MatchHandler {
	return &MatchHandler{pg: pg}
}

// ListMatches returns paginated list of matches
func (h *MatchHandler) ListMatches(c *gin.Context) {
	limit, _ := strconv.Atoi(c.DefaultQuery("limit", "20"))
	offset, _ := strconv.Atoi(c.DefaultQuery("offset", "0"))

	if h.pg == nil {
		c.JSON(http.StatusServiceUnavailable, gin.H{"error": "database unavailable"})
		return
	}

	matches, err := h.pg.ListMatches(c.Request.Context(), limit, offset)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"matches": matches,
		"count":   len(matches),
		"limit":   limit,
		"offset":  offset,
	})
}

// GetMatch returns a single match by ID
func (h *MatchHandler) GetMatch(c *gin.Context) {
	matchID := c.Param("matchId")

	if h.pg == nil {
		c.JSON(http.StatusServiceUnavailable, gin.H{"error": "database unavailable"})
		return
	}

	match, err := h.pg.GetMatch(c.Request.Context(), matchID)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "match not found"})
		return
	}

	c.JSON(http.StatusOK, match)
}

// GetRounds returns round data for a match
func (h *MatchHandler) GetRounds(c *gin.Context) {
	matchID := c.Param("matchId")

	// TODO: Implement round data from ClickHouse
	c.JSON(http.StatusOK, gin.H{
		"match_id": matchID,
		"rounds":   []interface{}{},
	})
}

// GetScoreboard returns full scoreboard for a match
func (h *MatchHandler) GetScoreboard(c *gin.Context) {
	matchID := c.Param("matchId")

	if h.pg == nil {
		c.JSON(http.StatusServiceUnavailable, gin.H{"error": "database unavailable"})
		return
	}

	stats, err := h.pg.GetPlayerStats(c.Request.Context(), matchID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"match_id":   matchID,
		"scoreboard": stats,
	})
}

// GetPlayerStats returns stats for a specific player in a match
func (h *MatchHandler) GetPlayerStats(c *gin.Context) {
	matchID := c.Param("matchId")
	steamID := c.Param("steamId")

	// TODO: Implement player-specific stats
	c.JSON(http.StatusOK, gin.H{
		"match_id": matchID,
		"steam_id": steamID,
		"stats":    gin.H{},
	})
}

// CompareMatches compares multiple matches
func (h *MatchHandler) CompareMatches(c *gin.Context) {
	matchIDs := c.QueryArray("ids")

	// TODO: Implement match comparison
	c.JSON(http.StatusOK, gin.H{
		"matches": matchIDs,
		"comparison": gin.H{},
	})
}

// GetUserMatches returns matches for a specific user
func (h *MatchHandler) GetUserMatches(c *gin.Context) {
	userID := c.Param("userId")
	limit, _ := strconv.Atoi(c.DefaultQuery("limit", "20"))
	offset, _ := strconv.Atoi(c.DefaultQuery("offset", "0"))

	if h.pg == nil {
		c.JSON(http.StatusServiceUnavailable, gin.H{"error": "database unavailable"})
		return
	}

	matches, err := h.pg.GetUserMatches(c.Request.Context(), userID, limit, offset)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"user_id": userID,
		"matches": matches,
		"count":   len(matches),
	})
}
