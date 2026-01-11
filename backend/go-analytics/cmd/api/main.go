package main

import (
	"context"
	"log"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/prometheus/client_golang/prometheus/promhttp"

	"fragger-analytics/internal/config"
	"fragger-analytics/internal/db"
	"fragger-analytics/internal/handlers"
	"fragger-analytics/internal/websocket"
)

func main() {
	// Load configuration
	cfg := config.Load()

	// Initialize ClickHouse client
	chClient, err := db.NewClickHouseClient(cfg.ClickHouseAddr)
	if err != nil {
		log.Printf("Warning: ClickHouse connection failed: %v", err)
		// Continue without ClickHouse for dev
	}

	// Initialize WebSocket hub
	hub := websocket.NewReplayHub()
	ctx, cancel := context.WithCancel(context.Background())
	defer cancel()
	go hub.Run(ctx)

	// Initialize handlers
	analyticsHandler := handlers.NewAnalyticsHandler(chClient)
	clutchHandler := handlers.NewClutchHandler(chClient)
	economyHandler := handlers.NewEconomyHandler(chClient)
	aimHandler := handlers.NewAimHandler(chClient)
	statsHandler := handlers.NewStatsHandler(chClient)

	// Initialize Gin router
	r := gin.Default()

	// Health & Metrics
	r.GET("/health", func(c *gin.Context) {
		c.JSON(http.StatusOK, gin.H{
			"status":  "up",
			"service": "go-analytics",
			"time":    time.Now().UTC(),
		})
	})
	r.GET("/metrics", gin.WrapH(promhttp.Handler()))

	// Analytics API routes
	api := r.Group("/api/v1/analytics")
	{
		// Core analytics
		api.GET("/matches/:matchId/ticks", analyticsHandler.GetMatchTicks)
		api.GET("/matches/:matchId/kills", analyticsHandler.GetKillEvents)
		api.GET("/matches/:matchId/heatmap", analyticsHandler.GetHeatmapData)
		api.GET("/matches/:matchId/stats", analyticsHandler.GetPlayerStats)

		// Clutches
		api.GET("/matches/:matchId/clutches", clutchHandler.GetMatchClutches)
		api.GET("/players/:steamId/clutches", clutchHandler.GetPlayerClutchStats)

		// Economy
		api.GET("/matches/:matchId/economy", economyHandler.GetMatchEconomy)
		api.GET("/matches/:matchId/economy/rounds", economyHandler.GetTeamEconomyByRound)
	}

	// Player stats API routes
	players := r.Group("/api/v1/players")
	{
		players.GET("/:steamId/aim", aimHandler.GetPlayerAimStats)
		players.GET("/:steamId/tactical", aimHandler.GetPlayerTacticalStats)
		players.GET("/:steamId/accuracy", aimHandler.GetWeaponAccuracy)
		players.GET("/:steamId/stats", statsHandler.GetPlayerMatchStats)
		players.GET("/:steamId/career", statsHandler.GetPlayerCareer)
		players.GET("/:steamId/rating-history", statsHandler.GetPlayerRatingHistory)
	}

	// WebSocket for replay streaming
	r.GET("/ws/replay/:matchId", hub.HandleReplayWS)

	// Start server
	srv := &http.Server{
		Addr:    ":" + cfg.ServerPort,
		Handler: r,
	}

	go func() {
		log.Printf("Analytics Service starting on :%s", cfg.ServerPort)
		if err := srv.ListenAndServe(); err != nil && err != http.ErrServerClosed {
			log.Fatalf("Server failed: %v", err)
		}
	}()

	// Graceful shutdown
	quit := make(chan os.Signal, 1)
	signal.Notify(quit, syscall.SIGINT, syscall.SIGTERM)
	<-quit
	log.Println("Shutting down server...")

	shutdownCtx, shutdownCancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer shutdownCancel()

	if err := srv.Shutdown(shutdownCtx); err != nil {
		log.Fatalf("Server forced to shutdown: %v", err)
	}

	if chClient != nil {
		chClient.Close()
	}

	log.Println("Server exited")
}

