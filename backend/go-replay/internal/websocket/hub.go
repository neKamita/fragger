package websocket

import (
	"context"
	"encoding/json"
	"log"
	"net/http"
	"sync"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/gorilla/websocket"
)

var upgrader = websocket.Upgrader{
	ReadBufferSize:  1024,
	WriteBufferSize: 1024,
	CheckOrigin:     func(r *http.Request) bool { return true },
}

// ReplayHub manages WebSocket connections for replay streaming
type ReplayHub struct {
	clients    map[*websocket.Conn]*ClientSession
	register   chan *ClientSession
	unregister chan *websocket.Conn
	broadcast  chan *ReplayFrame
	mu         sync.RWMutex
}

// ClientSession tracks client state
type ClientSession struct {
	Conn      *websocket.Conn
	MatchID   string
	CurrentTick int
	Speed     float32
	Paused    bool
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
	Name      string  `json:"name"`
	Team      string  `json:"team"`
	PosX      float32 `json:"pos_x"`
	PosY      float32 `json:"pos_y"`
	ViewYaw   float32 `json:"view_yaw"`
	HP        uint8   `json:"hp"`
	Armor     uint8   `json:"armor"`
	IsAlive   bool    `json:"is_alive"`
	IsFlashed bool    `json:"is_flashed"`
	WeaponID  uint16  `json:"weapon_id"`
	Money     int     `json:"money"`
}

// GameEvent represents events like kills, grenades
type GameEvent struct {
	Type string          `json:"type"`
	Tick uint32          `json:"tick"`
	Data json.RawMessage `json:"data"`
}

// PlaybackCommand from client
type PlaybackCommand struct {
	Action string  `json:"action"` // play, pause, seek, speed
	Tick   uint32  `json:"tick,omitempty"`
	Speed  float32 `json:"speed,omitempty"`
}

// NewReplayHub creates a new hub
func NewReplayHub() *ReplayHub {
	return &ReplayHub{
		clients:    make(map[*websocket.Conn]*ClientSession),
		register:   make(chan *ClientSession),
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
		case session := <-h.register:
			h.mu.Lock()
			h.clients[session.Conn] = session
			h.mu.Unlock()
			log.Printf("Client connected: match=%s", session.MatchID)

		case conn := <-h.unregister:
			h.mu.Lock()
			if _, ok := h.clients[conn]; ok {
				delete(h.clients, conn)
				conn.Close()
			}
			h.mu.Unlock()

		case frame := <-h.broadcast:
			h.mu.RLock()
			for conn, session := range h.clients {
				if session.MatchID == frame.MatchID && !session.Paused {
					if err := conn.WriteJSON(frame); err != nil {
						h.unregister <- conn
					}
				}
			}
			h.mu.RUnlock()
		}
	}
}

// HandleReplayWS handles WebSocket upgrade for recorded replays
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

	session := &ClientSession{
		Conn:    conn,
		MatchID: matchID,
		Speed:   1.0,
		Paused:  true,
	}
	h.register <- session

	go h.handleClientMessages(conn, session)
}

// HandleLiveWS handles WebSocket for live match streaming
func (h *ReplayHub) HandleLiveWS(c *gin.Context) {
	matchID := c.Param("matchId")
	conn, err := upgrader.Upgrade(c.Writer, c.Request, nil)
	if err != nil {
		return
	}

	session := &ClientSession{
		Conn:    conn,
		MatchID: matchID,
		Speed:   1.0,
		Paused:  false, // Live is always playing
	}
	h.register <- session

	go h.handleClientMessages(conn, session)
}

func (h *ReplayHub) handleClientMessages(conn *websocket.Conn, session *ClientSession) {
	defer func() { h.unregister <- conn }()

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
			continue
		}

		switch cmd.Action {
		case "play":
			session.Paused = false
		case "pause":
			session.Paused = true
		case "seek":
			session.CurrentTick = int(cmd.Tick)
		case "speed":
			session.Speed = cmd.Speed
		}

		// Acknowledge command
		conn.WriteJSON(gin.H{
			"ack":    cmd.Action,
			"tick":   session.CurrentTick,
			"paused": session.Paused,
			"speed":  session.Speed,
		})
	}
}

// GetReplayState returns current replay state via REST
func (h *ReplayHub) GetReplayState(c *gin.Context) {
	matchID := c.Param("matchId")

	h.mu.RLock()
	var viewers int
	for _, session := range h.clients {
		if session.MatchID == matchID {
			viewers++
		}
	}
	h.mu.RUnlock()

	c.JSON(http.StatusOK, gin.H{
		"match_id": matchID,
		"viewers":  viewers,
		"time":     time.Now().UTC(),
	})
}

// BroadcastFrame sends a frame to all clients watching a match
func (h *ReplayHub) BroadcastFrame(frame *ReplayFrame) {
	frame.Timestamp = time.Now().UnixMilli()
	h.broadcast <- frame
}
