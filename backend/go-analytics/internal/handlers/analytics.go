package handlers

import (
	"net/http"
	"strconv"

	"fragger-analytics/internal/db"

	"github.com/gin-gonic/gin"
)

// AnalyticsHandler handles analytics API requests
type AnalyticsHandler struct {
	ch *db.ClickHouseClient
}

// NewAnalyticsHandler creates a new handler
func NewAnalyticsHandler(ch *db.ClickHouseClient) *AnalyticsHandler {
	return &AnalyticsHandler{ch: ch}
}

// GetMatchTicks returns tick data for a match round
func (h *AnalyticsHandler) GetMatchTicks(c *gin.Context) {
	matchID := c.Param("matchId")
	roundStr := c.DefaultQuery("round", "1")

	roundNum := 1
	if parsed, err := strconv.Atoi(roundStr); err == nil && parsed > 0 {
		roundNum = parsed
	}

	ticks, err := h.ch.GetMatchTicks(c.Request.Context(), matchID, roundNum)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"match_id": matchID,
		"round":    roundNum,
		"ticks":    ticks,
		"count":    len(ticks),
	})
}

// GetKillEvents returns kill events for a match
func (h *AnalyticsHandler) GetKillEvents(c *gin.Context) {
	matchID := c.Param("matchId")

	events, err := h.ch.GetKillEvents(c.Request.Context(), matchID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"match_id": matchID,
		"kills":    events,
		"count":    len(events),
	})
}

// GetHeatmapData returns aggregated heatmap data
func (h *AnalyticsHandler) GetHeatmapData(c *gin.Context) {
	matchID := c.Param("matchId")
	heatmapType := c.DefaultQuery("type", "kills") // kills, deaths, positions

	if h.ch == nil {
		c.JSON(http.StatusServiceUnavailable, gin.H{"error": "database unavailable"})
		return
	}

	data, err := h.ch.GetHeatmapData(c.Request.Context(), matchID, heatmapType)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"match_id": matchID,
		"type":     heatmapType,
		"data":     data,
		"count":    len(data),
	})
}

// GetPlayerStats returns player statistics for a match
func (h *AnalyticsHandler) GetPlayerStats(c *gin.Context) {
	matchID := c.Param("matchId")

	if h.ch == nil {
		c.JSON(http.StatusServiceUnavailable, gin.H{"error": "database unavailable"})
		return
	}

	stats, err := h.ch.GetPlayerMatchStats(c.Request.Context(), matchID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"match_id": matchID,
		"players":  stats,
		"count":    len(stats),
	})
}
