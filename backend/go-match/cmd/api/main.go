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

	"go-match/internal/config"
	"go-match/internal/db"
	"go-match/internal/handlers"
)

func main() {
	cfg := config.Load()

	// Initialize PostgreSQL connection
	pgClient, err := db.NewPostgresClient(cfg.PostgresURL)
	if err != nil {
		log.Printf("Warning: PostgreSQL connection failed: %v", err)
	}

	// Initialize handlers
	matchHandler := handlers.NewMatchHandler(pgClient)

	// Initialize Gin router
	r := gin.Default()

	// Health & Metrics
	r.GET("/health", func(c *gin.Context) {
		c.JSON(http.StatusOK, gin.H{
			"status":  "up",
			"service": "go-match",
			"time":    time.Now().UTC(),
		})
	})
	r.GET("/metrics", gin.WrapH(promhttp.Handler()))

	// Match API routes
	api := r.Group("/api/v1/matches")
	{
		api.GET("", matchHandler.ListMatches)
		api.GET("/:matchId", matchHandler.GetMatch)
		api.GET("/:matchId/rounds", matchHandler.GetRounds)
		api.GET("/:matchId/scoreboard", matchHandler.GetScoreboard)
		api.GET("/:matchId/players/:steamId", matchHandler.GetPlayerStats)
		api.GET("/compare", matchHandler.CompareMatches)
	}

	// User match history
	r.GET("/api/v1/users/:userId/matches", matchHandler.GetUserMatches)

	// Start server
	srv := &http.Server{
		Addr:    ":" + cfg.ServerPort,
		Handler: r,
	}

	go func() {
		log.Printf("Match Service starting on :%s", cfg.ServerPort)
		if err := srv.ListenAndServe(); err != nil && err != http.ErrServerClosed {
			log.Fatalf("Server failed: %v", err)
		}
	}()

	// Graceful shutdown
	quit := make(chan os.Signal, 1)
	signal.Notify(quit, syscall.SIGINT, syscall.SIGTERM)
	<-quit
	log.Println("Shutting down Match Service...")

	shutdownCtx, shutdownCancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer shutdownCancel()
	srv.Shutdown(shutdownCtx)

	if pgClient != nil {
		pgClient.Close()
	}
	log.Println("Match Service exited")
}
