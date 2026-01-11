package handlers

import (
	"net/http"
	"sync"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/google/uuid"

	"go-export/internal/config"
)

// ExportHandler handles export-related API requests
type ExportHandler struct {
	cfg  *config.Config
	jobs map[string]*ExportJob
	mu   sync.RWMutex
}

// ExportJob represents an export job
type ExportJob struct {
	ID        string    `json:"id"`
	Type      string    `json:"type"` // gif, video, clip
	Status    string    `json:"status"` // pending, processing, completed, failed
	MatchID   string    `json:"match_id"`
	StartTick int       `json:"start_tick"`
	EndTick   int       `json:"end_tick"`
	FileID    string    `json:"file_id,omitempty"`
	FileURL   string    `json:"file_url,omitempty"`
	Error     string    `json:"error,omitempty"`
	CreatedAt time.Time `json:"created_at"`
	UpdatedAt time.Time `json:"updated_at"`
}

// ExportRequest represents export request body
type ExportRequest struct {
	MatchID   string   `json:"match_id" binding:"required"`
	StartTick int      `json:"start_tick" binding:"required"`
	EndTick   int      `json:"end_tick" binding:"required"`
	Players   []uint64 `json:"players,omitempty"` // Optional: filter by players
	Width     int      `json:"width,omitempty"`   // Default: 1280
	Height    int      `json:"height,omitempty"`  // Default: 720
	FPS       int      `json:"fps,omitempty"`     // Default: 30
	Quality   string   `json:"quality,omitempty"` // low, medium, high
}

// NewExportHandler creates a new handler
func NewExportHandler(cfg *config.Config) *ExportHandler {
	return &ExportHandler{
		cfg:  cfg,
		jobs: make(map[string]*ExportJob),
	}
}

// CreateGIF creates a GIF export job
func (h *ExportHandler) CreateGIF(c *gin.Context) {
	var req ExportRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	job := h.createJob("gif", req)
	go h.processGIF(job, req)

	c.JSON(http.StatusAccepted, job)
}

// CreateVideo creates a video export job
func (h *ExportHandler) CreateVideo(c *gin.Context) {
	var req ExportRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	job := h.createJob("video", req)
	go h.processVideo(job, req)

	c.JSON(http.StatusAccepted, job)
}

// CreateClip creates a highlight clip export job
func (h *ExportHandler) CreateClip(c *gin.Context) {
	var req ExportRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	job := h.createJob("clip", req)
	go h.processClip(job, req)

	c.JSON(http.StatusAccepted, job)
}

// GetJobStatus returns the status of an export job
func (h *ExportHandler) GetJobStatus(c *gin.Context) {
	jobID := c.Param("jobId")

	h.mu.RLock()
	job, exists := h.jobs[jobID]
	h.mu.RUnlock()

	if !exists {
		c.JSON(http.StatusNotFound, gin.H{"error": "job not found"})
		return
	}

	c.JSON(http.StatusOK, job)
}

// DownloadFile returns download URL for exported file
func (h *ExportHandler) DownloadFile(c *gin.Context) {
	fileID := c.Param("fileId")

	// TODO: Generate presigned URL from MinIO
	c.JSON(http.StatusOK, gin.H{
		"file_id": fileID,
		"url":     "/exports/" + fileID,
		"expires": time.Now().Add(1 * time.Hour).UTC(),
	})
}

func (h *ExportHandler) createJob(jobType string, req ExportRequest) *ExportJob {
	job := &ExportJob{
		ID:        uuid.New().String(),
		Type:      jobType,
		Status:    "pending",
		MatchID:   req.MatchID,
		StartTick: req.StartTick,
		EndTick:   req.EndTick,
		CreatedAt: time.Now().UTC(),
		UpdatedAt: time.Now().UTC(),
	}

	h.mu.Lock()
	h.jobs[job.ID] = job
	h.mu.Unlock()

	return job
}

func (h *ExportHandler) updateJobStatus(jobID, status string, fileID string, err error) {
	h.mu.Lock()
	defer h.mu.Unlock()

	if job, exists := h.jobs[jobID]; exists {
		job.Status = status
		job.UpdatedAt = time.Now().UTC()
		if fileID != "" {
			job.FileID = fileID
		}
		if err != nil {
			job.Error = err.Error()
		}
	}
}

func (h *ExportHandler) processGIF(job *ExportJob, req ExportRequest) {
	h.updateJobStatus(job.ID, "processing", "", nil)

	// TODO: Implement actual GIF generation
	// 1. Fetch tick data from ClickHouse
	// 2. Generate frames using image/gif
	// 3. Upload to MinIO
	// 4. Update job status

	time.Sleep(2 * time.Second) // Simulate processing
	fileID := uuid.New().String() + ".gif"
	h.updateJobStatus(job.ID, "completed", fileID, nil)
}

func (h *ExportHandler) processVideo(job *ExportJob, req ExportRequest) {
	h.updateJobStatus(job.ID, "processing", "", nil)

	// TODO: Implement video generation using FFmpeg
	// 1. Fetch tick data
	// 2. Generate frames
	// 3. Use FFmpeg to encode to MP4
	// 4. Upload to MinIO

	time.Sleep(5 * time.Second) // Simulate processing
	fileID := uuid.New().String() + ".mp4"
	h.updateJobStatus(job.ID, "completed", fileID, nil)
}

func (h *ExportHandler) processClip(job *ExportJob, req ExportRequest) {
	h.updateJobStatus(job.ID, "processing", "", nil)

	// TODO: Implement clip generation
	// Similar to video but with additional overlays/effects

	time.Sleep(3 * time.Second) // Simulate processing
	fileID := uuid.New().String() + ".mp4"
	h.updateJobStatus(job.ID, "completed", fileID, nil)
}
