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

	"go-export/internal/config"
	"go-export/internal/handlers"
)

func main() {
	cfg := config.Load()

	// Initialize handlers
	exportHandler := handlers.NewExportHandler(cfg)

	// Initialize Gin router
	r := gin.Default()

	// Health & Metrics
	r.GET("/health", func(c *gin.Context) {
		c.JSON(http.StatusOK, gin.H{
			"status":  "up",
			"service": "go-export",
			"time":    time.Now().UTC(),
		})
	})
	r.GET("/metrics", gin.WrapH(promhttp.Handler()))

	// Export API routes
	api := r.Group("/api/v1/export")
	{
		api.POST("/gif", exportHandler.CreateGIF)
		api.POST("/video", exportHandler.CreateVideo)
		api.POST("/clip", exportHandler.CreateClip)
		api.GET("/jobs/:jobId", exportHandler.GetJobStatus)
		api.GET("/download/:fileId", exportHandler.DownloadFile)
	}

	// Start server
	srv := &http.Server{
		Addr:    ":" + cfg.ServerPort,
		Handler: r,
	}

	go func() {
		log.Printf("Export Service starting on :%s", cfg.ServerPort)
		if err := srv.ListenAndServe(); err != nil && err != http.ErrServerClosed {
			log.Fatalf("Server failed: %v", err)
		}
	}()

	// Graceful shutdown
	quit := make(chan os.Signal, 1)
	signal.Notify(quit, syscall.SIGINT, syscall.SIGTERM)
	<-quit
	log.Println("Shutting down Export Service...")

	shutdownCtx, shutdownCancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer shutdownCancel()
	srv.Shutdown(shutdownCtx)
	log.Println("Export Service exited")
}
