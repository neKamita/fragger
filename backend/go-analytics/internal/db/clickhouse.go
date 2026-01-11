package db

import (
	"context"
	"fmt"
	"log"

	"github.com/ClickHouse/clickhouse-go/v2"
	"github.com/ClickHouse/clickhouse-go/v2/lib/driver"
)

// ClickHouseClient wraps ClickHouse connection
type ClickHouseClient struct {
	conn driver.Conn
}

// NewClickHouseClient creates a new ClickHouse connection
func NewClickHouseClient(addr string) (*ClickHouseClient, error) {
	conn, err := clickhouse.Open(&clickhouse.Options{
		Addr: []string{addr},
		Auth: clickhouse.Auth{
			Database: "fragger",
			Username: "default",
			Password: "",
		},
		Debug: false,
		Settings: clickhouse.Settings{
			"max_execution_time": 60,
		},
	})
	if err != nil {
		return nil, fmt.Errorf("failed to connect to ClickHouse: %w", err)
	}

	if err := conn.Ping(context.Background()); err != nil {
		return nil, fmt.Errorf("failed to ping ClickHouse: %w", err)
	}

	log.Println("Connected to ClickHouse")
	return &ClickHouseClient{conn: conn}, nil
}

// Close closes the connection
func (c *ClickHouseClient) Close() error {
	return c.conn.Close()
}

// Conn returns the underlying connection for direct queries
func (c *ClickHouseClient) Conn() driver.Conn {
	return c.conn
}

// GetMatchTicks retrieves tick data for a match
func (c *ClickHouseClient) GetMatchTicks(ctx context.Context, matchID string, round int) ([]MatchTick, error) {
	query := `
		SELECT match_id, tick, round, steam_id, team, pos_x, pos_y, pos_z,
		       view_yaw, hp, armor, weapon_id, is_alive, is_flashed
		FROM fragger.match_ticks
		WHERE match_id = ? AND round = ?
		ORDER BY tick, steam_id
	`

	rows, err := c.conn.Query(ctx, query, matchID, round)
	if err != nil {
		return nil, fmt.Errorf("failed to query match ticks: %w", err)
	}
	defer rows.Close()

	var ticks []MatchTick
	for rows.Next() {
		var t MatchTick
		if err := rows.Scan(
			&t.MatchID, &t.Tick, &t.Round, &t.SteamID, &t.Team,
			&t.PosX, &t.PosY, &t.PosZ, &t.ViewYaw,
			&t.HP, &t.Armor, &t.WeaponID, &t.IsAlive, &t.IsFlashed,
		); err != nil {
			return nil, fmt.Errorf("failed to scan row: %w", err)
		}
		ticks = append(ticks, t)
	}

	return ticks, nil
}

// GetKillEvents retrieves kill events for a match
func (c *ClickHouseClient) GetKillEvents(ctx context.Context, matchID string) ([]KillEvent, error) {
	query := `
		SELECT match_id, tick, round, killer_steam_id, victim_steam_id,
		       weapon, is_headshot, is_wallbang, killer_x, killer_y, victim_x, victim_y
		FROM fragger.kill_events
		WHERE match_id = ?
		ORDER BY tick
	`

	rows, err := c.conn.Query(ctx, query, matchID)
	if err != nil {
		return nil, fmt.Errorf("failed to query kill events: %w", err)
	}
	defer rows.Close()

	var events []KillEvent
	for rows.Next() {
		var e KillEvent
		if err := rows.Scan(
			&e.MatchID, &e.Tick, &e.Round, &e.KillerSteamID, &e.VictimSteamID,
			&e.Weapon, &e.IsHeadshot, &e.IsWallbang,
			&e.KillerX, &e.KillerY, &e.VictimX, &e.VictimY,
		); err != nil {
			return nil, fmt.Errorf("failed to scan row: %w", err)
		}
		events = append(events, e)
	}

	return events, nil
}

// MatchTick represents a single tick of player state
type MatchTick struct {
	MatchID   string  `json:"match_id"`
	Tick      uint32  `json:"tick"`
	Round     uint8   `json:"round"`
	SteamID   uint64  `json:"steam_id"`
	Team      string  `json:"team"`
	PosX      float32 `json:"pos_x"`
	PosY      float32 `json:"pos_y"`
	PosZ      float32 `json:"pos_z"`
	ViewYaw   float32 `json:"view_yaw"`
	HP        uint8   `json:"hp"`
	Armor     uint8   `json:"armor"`
	WeaponID  uint16  `json:"weapon_id"`
	IsAlive   bool    `json:"is_alive"`
	IsFlashed bool    `json:"is_flashed"`
}

// KillEvent represents a kill in the match
type KillEvent struct {
	MatchID       string  `json:"match_id"`
	Tick          uint32  `json:"tick"`
	Round         uint8   `json:"round"`
	KillerSteamID uint64  `json:"killer_steam_id"`
	VictimSteamID uint64  `json:"victim_steam_id"`
	Weapon        string  `json:"weapon"`
	IsHeadshot    bool    `json:"is_headshot"`
	IsWallbang    bool    `json:"is_wallbang"`
	KillerX       float32 `json:"killer_x"`
	KillerY       float32 `json:"killer_y"`
	VictimX       float32 `json:"victim_x"`
	VictimY       float32 `json:"victim_y"`
}

// PlayerAimStats represents aggregated aim statistics
type PlayerAimStats struct {
	TotalShots       int     `json:"total_shots"`
	TotalHits        int     `json:"total_hits"`
	HeadshotHits     int     `json:"headshot_hits"`
	AccuracyPercent  float32 `json:"accuracy_percent"`
	HeadshotPercent  float32 `json:"headshot_percent"`
	AvgReactionTime  float32 `json:"avg_reaction_time"`
	AvgTimeToKill    float32 `json:"avg_time_to_kill"`
}

// WeaponStats represents per-weapon statistics
type WeaponStats struct {
	Weapon     string  `json:"weapon"`
	Shots      int     `json:"shots"`
	Hits       int     `json:"hits"`
	Headshots  int     `json:"headshots"`
	Accuracy   float32 `json:"accuracy"`
	HSPercent  float32 `json:"hs_percent"`
}

// HeatmapPoint represents a position data point
type HeatmapPoint struct {
	X     float32 `json:"x"`
	Y     float32 `json:"y"`
	Count int     `json:"count"`
}

// PlayerMatchStat represents aggregated player stats for a match
type PlayerMatchStat struct {
	SteamID   uint64  `json:"steam_id"`
	Kills     int     `json:"kills"`
	Deaths    int     `json:"deaths"`
	Assists   int     `json:"assists"`
	ADR       float32 `json:"adr"`
	KAST      float32 `json:"kast"`
	Rating    float32 `json:"rating"`
}

// GetPlayerAimStats retrieves aggregated aim statistics for a player
func (c *ClickHouseClient) GetPlayerAimStats(ctx context.Context, steamID uint64, matchID string) (*PlayerAimStats, error) {
	query := `
		SELECT
			countIf(event_type = 'shot') as total_shots,
			countIf(event_type = 'hit') as total_hits,
			countIf(event_type = 'hit' AND is_headshot = 1) as headshot_hits,
			if(total_shots > 0, total_hits / total_shots * 100, 0) as accuracy,
			if(total_hits > 0, headshot_hits / total_hits * 100, 0) as hs_percent,
			avg(reaction_time_ms) as avg_reaction,
			avg(time_to_kill_ms) as avg_ttk
		FROM fragger.shot_events
		WHERE steam_id = ? AND (? = '' OR match_id = ?)
	`

	var stats PlayerAimStats
	row := c.conn.QueryRow(ctx, query, steamID, matchID, matchID)
	if err := row.Scan(
		&stats.TotalShots, &stats.TotalHits, &stats.HeadshotHits,
		&stats.AccuracyPercent, &stats.HeadshotPercent,
		&stats.AvgReactionTime, &stats.AvgTimeToKill,
	); err != nil {
		return nil, fmt.Errorf("failed to get aim stats: %w", err)
	}
	return &stats, nil
}

// GetWeaponAccuracy retrieves per-weapon accuracy statistics
func (c *ClickHouseClient) GetWeaponAccuracy(ctx context.Context, steamID uint64) ([]WeaponStats, error) {
	query := `
		SELECT
			weapon,
			countIf(event_type = 'shot') as shots,
			countIf(event_type = 'hit') as hits,
			countIf(event_type = 'hit' AND is_headshot = 1) as headshots,
			if(shots > 0, hits / shots * 100, 0) as accuracy,
			if(hits > 0, headshots / hits * 100, 0) as hs_percent
		FROM fragger.shot_events
		WHERE steam_id = ?
		GROUP BY weapon
		ORDER BY shots DESC
	`

	rows, err := c.conn.Query(ctx, query, steamID)
	if err != nil {
		return nil, fmt.Errorf("failed to query weapon stats: %w", err)
	}
	defer rows.Close()

	var weapons []WeaponStats
	for rows.Next() {
		var w WeaponStats
		if err := rows.Scan(&w.Weapon, &w.Shots, &w.Hits, &w.Headshots, &w.Accuracy, &w.HSPercent); err != nil {
			return nil, err
		}
		weapons = append(weapons, w)
	}
	return weapons, nil
}

// GetHeatmapData retrieves aggregated position data for heatmap visualization
func (c *ClickHouseClient) GetHeatmapData(ctx context.Context, matchID string, heatmapType string) ([]HeatmapPoint, error) {
	var query string
	switch heatmapType {
	case "kills":
		query = `
			SELECT round(victim_x, -1) as x, round(victim_y, -1) as y, count() as cnt
			FROM fragger.kill_events
			WHERE match_id = ?
			GROUP BY x, y
		`
	case "deaths":
		query = `
			SELECT round(victim_x, -1) as x, round(victim_y, -1) as y, count() as cnt
			FROM fragger.kill_events
			WHERE match_id = ?
			GROUP BY x, y
		`
	default: // positions
		query = `
			SELECT round(pos_x, -1) as x, round(pos_y, -1) as y, count() as cnt
			FROM fragger.match_ticks
			WHERE match_id = ?
			GROUP BY x, y
		`
	}

	rows, err := c.conn.Query(ctx, query, matchID)
	if err != nil {
		return nil, fmt.Errorf("failed to query heatmap: %w", err)
	}
	defer rows.Close()

	var points []HeatmapPoint
	for rows.Next() {
		var p HeatmapPoint
		if err := rows.Scan(&p.X, &p.Y, &p.Count); err != nil {
			return nil, err
		}
		points = append(points, p)
	}
	return points, nil
}

// GetPlayerMatchStats retrieves aggregated player statistics for a match
func (c *ClickHouseClient) GetPlayerMatchStats(ctx context.Context, matchID string) ([]PlayerMatchStat, error) {
	query := `
		SELECT
			steam_id,
			countIf(event_type = 'kill') as kills,
			countIf(event_type = 'death') as deaths,
			countIf(event_type = 'assist') as assists,
			avg(damage) as adr,
			count(DISTINCT round) as rounds
		FROM fragger.player_events
		WHERE match_id = ?
		GROUP BY steam_id
	`

	rows, err := c.conn.Query(ctx, query, matchID)
	if err != nil {
		return nil, fmt.Errorf("failed to query player stats: %w", err)
	}
	defer rows.Close()

	var stats []PlayerMatchStat
	for rows.Next() {
		var s PlayerMatchStat
		var rounds int
		if err := rows.Scan(&s.SteamID, &s.Kills, &s.Deaths, &s.Assists, &s.ADR, &rounds); err != nil {
			return nil, err
		}
		if rounds > 0 {
			s.ADR = s.ADR / float32(rounds)
		}
		stats = append(stats, s)
	}
	return stats, nil
}

