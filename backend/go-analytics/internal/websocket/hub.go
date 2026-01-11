package websocket

import (
	"context"
	"encoding/json"
	"log"
	"sync"
	"time"

	"net/http"

	"github.com/gin-gonic/gin"
	"github.com/gorilla/websocket"
)

var upgrader = websocket.Upgrader{
	ReadBufferSize:  1024,
	WriteBufferSize: 1024,
	CheckOrigin: func(r *http.Request) bool {
		return true // Allow all origins in dev
	},
}

// ReplayHub manages WebSocket connections for replay streaming
type ReplayHub struct {
	clients    map[*websocket.Conn]string // conn -> matchID
	register   chan *clientRegistration
	unregister chan *websocket.Conn
	broadcast  chan *ReplayFrame
	mu         sync.RWMutex
}

type clientRegistration struct {
	conn    *websocket.Conn
	matchID string
}

// ReplayFrame represents a frame of replay data
type ReplayFrame struct {
	MatchID   string        `json:"match_id"`
	Tick      uint32        `json:"tick"`
	Round     uint8         `json:"round"`
	Timestamp int64         `json:"timestamp"`
	Players   []PlayerState `json:"players"`
	Events    []GameEvent   `json:"events,omitempty"`
}

// PlayerState represents player position at a tick
type PlayerState struct {
	SteamID   uint64  `json:"steam_id"`
	Team      string  `json:"team"`
	PosX      float32 `json:"pos_x"`
	PosY      float32 `json:"pos_y"`
	ViewYaw   float32 `json:"view_yaw"`
	HP        uint8   `json:"hp"`
	IsAlive   bool    `json:"is_alive"`
	IsFlashed bool    `json:"is_flashed"`
	WeaponID  uint16  `json:"weapon_id"`
}

// GameEvent represents events like kills, grenades
type GameEvent struct {
	Type string          `json:"type"` // kill, flash, smoke, etc.
	Tick uint32          `json:"tick"`
	Data json.RawMessage `json:"data"`
}

// NewReplayHub creates a new hub instance
func NewReplayHub() *ReplayHub {
	return &ReplayHub{
		clients:    make(map[*websocket.Conn]string),
		register:   make(chan *clientRegistration),
		unregister: make(chan *websocket.Conn),
		broadcast:  make(chan *ReplayFrame, 256),
	}
}

// Run starts the hub event loop
func (h *ReplayHub) Run(ctx context.Context) {
	for {
		select {
		case <-ctx.Done():
			return
		case reg := <-h.register:
			h.mu.Lock()
			h.clients[reg.conn] = reg.matchID
			h.mu.Unlock()
			log.Printf("Client connected for match: %s", reg.matchID)

		case conn := <-h.unregister:
			h.mu.Lock()
			if _, ok := h.clients[conn]; ok {
				delete(h.clients, conn)
				conn.Close()
			}
			h.mu.Unlock()

		case frame := <-h.broadcast:
			h.mu.RLock()
			for conn, matchID := range h.clients {
				if matchID == frame.MatchID {
					if err := conn.WriteJSON(frame); err != nil {
						log.Printf("Error writing to websocket: %v", err)
						h.unregister <- conn
					}
				}
			}
			h.mu.RUnlock()
		}
	}
}

// HandleReplayWS handles WebSocket upgrade for replay streaming
func (h *ReplayHub) HandleReplayWS(c *gin.Context) {
	matchID := c.Param("matchId")
	if matchID == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "matchId required"})
		return
	}

	conn, err := upgrader.Upgrade(c.Writer, c.Request, nil)
	if err != nil {
		log.Printf("WebSocket upgrade failed: %v", err)
		return
	}

	h.register <- &clientRegistration{conn: conn, matchID: matchID}

	// Handle incoming messages (play/pause/seek commands)
	go func() {
		defer func() {
			h.unregister <- conn
		}()

		for {
			_, msg, err := conn.ReadMessage()
			if err != nil {
				if websocket.IsUnexpectedCloseError(err, websocket.CloseGoingAway, websocket.CloseAbnormalClosure) {
					log.Printf("WebSocket error: %v", err)
				}
				break
			}

			var cmd PlaybackCommand
			if err := json.Unmarshal(msg, &cmd); err != nil {
				log.Printf("Invalid command: %v", err)
				continue
			}

			h.handleCommand(conn, matchID, &cmd)
		}
	}()
}

// PlaybackCommand represents client commands
type PlaybackCommand struct {
	Action string `json:"action"` // play, pause, seek
	Tick   uint32 `json:"tick,omitempty"`
	Speed  float32 `json:"speed,omitempty"`
}

func (h *ReplayHub) handleCommand(conn *websocket.Conn, matchID string, cmd *PlaybackCommand) {
	log.Printf("Received command for match %s: %s", matchID, cmd.Action)
	// TODO: Implement playback control logic
}

// BroadcastFrame sends a frame to all clients watching a match
func (h *ReplayHub) BroadcastFrame(frame *ReplayFrame) {
	frame.Timestamp = time.Now().UnixMilli()
	h.broadcast <- frame
}
