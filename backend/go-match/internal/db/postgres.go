package db

import (
	"context"
	"fmt"
	"log"

	"github.com/jackc/pgx/v5/pgxpool"
)

// PostgresClient wraps PostgreSQL connection pool
type PostgresClient struct {
	pool *pgxpool.Pool
}

// NewPostgresClient creates a new PostgreSQL connection pool
func NewPostgresClient(connString string) (*PostgresClient, error) {
	pool, err := pgxpool.New(context.Background(), connString)
	if err != nil {
		return nil, fmt.Errorf("failed to connect to PostgreSQL: %w", err)
	}

	if err := pool.Ping(context.Background()); err != nil {
		return nil, fmt.Errorf("failed to ping PostgreSQL: %w", err)
	}

	log.Println("Connected to PostgreSQL")
	return &PostgresClient{pool: pool}, nil
}

// Close closes the connection pool
func (c *PostgresClient) Close() {
	c.pool.Close()
}

// Match represents a match record
type Match struct {
	ID          string  `json:"id"`
	DemoID      string  `json:"demo_id"`
	MapName     string  `json:"map_name"`
	MatchDate   string  `json:"match_date"`
	ScoreT      int     `json:"score_t"`
	ScoreCT     int     `json:"score_ct"`
	WinnerTeam  string  `json:"winner_team"`
	Duration    int     `json:"duration_seconds"`
	ServerName  string  `json:"server_name"`
	TickRate    int     `json:"tick_rate"`
}

// PlayerStats represents player statistics in a match
type PlayerStats struct {
	SteamID     uint64  `json:"steam_id"`
	Username    string  `json:"username"`
	Team        string  `json:"team"`
	Kills       int     `json:"kills"`
	Deaths      int     `json:"deaths"`
	Assists     int     `json:"assists"`
	ADR         float64 `json:"adr"`
	KAST        float64 `json:"kast"`
	Rating      float64 `json:"rating"`
	Headshots   int     `json:"headshots"`
	FirstKills  int     `json:"first_kills"`
	FirstDeaths int     `json:"first_deaths"`
	ClutchesWon int     `json:"clutches_won"`
	MVPs        int     `json:"mvps"`
}

// GetMatch retrieves a match by ID
func (c *PostgresClient) GetMatch(ctx context.Context, matchID string) (*Match, error) {
	query := `
		SELECT id, demo_id, map_name, match_date, score_t, score_ct,
		       winner_team, duration_seconds, server_name, tick_rate
		FROM fragger.matches
		WHERE id = $1
	`

	var m Match
	err := c.pool.QueryRow(ctx, query, matchID).Scan(
		&m.ID, &m.DemoID, &m.MapName, &m.MatchDate,
		&m.ScoreT, &m.ScoreCT, &m.WinnerTeam,
		&m.Duration, &m.ServerName, &m.TickRate,
	)
	if err != nil {
		return nil, err
	}
	return &m, nil
}

// ListMatches retrieves matches with pagination
func (c *PostgresClient) ListMatches(ctx context.Context, limit, offset int) ([]Match, error) {
	query := `
		SELECT id, demo_id, map_name, match_date, score_t, score_ct,
		       winner_team, duration_seconds, server_name, tick_rate
		FROM fragger.matches
		ORDER BY match_date DESC
		LIMIT $1 OFFSET $2
	`

	rows, err := c.pool.Query(ctx, query, limit, offset)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var matches []Match
	for rows.Next() {
		var m Match
		if err := rows.Scan(
			&m.ID, &m.DemoID, &m.MapName, &m.MatchDate,
			&m.ScoreT, &m.ScoreCT, &m.WinnerTeam,
			&m.Duration, &m.ServerName, &m.TickRate,
		); err != nil {
			return nil, err
		}
		matches = append(matches, m)
	}
	return matches, nil
}

// GetPlayerStats retrieves player stats for a match
func (c *PostgresClient) GetPlayerStats(ctx context.Context, matchID string) ([]PlayerStats, error) {
	query := `
		SELECT steam_id, kills, deaths, assists, adr, kast,
		       rating, headshot_count, first_kills, first_deaths, clutches_won, mvp_count
		FROM fragger.player_match_stats
		WHERE match_id = $1
		ORDER BY rating DESC
	`

	rows, err := c.pool.Query(ctx, query, matchID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var stats []PlayerStats
	for rows.Next() {
		var s PlayerStats
		if err := rows.Scan(
			&s.SteamID, &s.Kills, &s.Deaths, &s.Assists,
			&s.ADR, &s.KAST, &s.Rating, &s.Headshots,
			&s.FirstKills, &s.FirstDeaths, &s.ClutchesWon, &s.MVPs,
		); err != nil {
			return nil, err
		}
		stats = append(stats, s)
	}
	return stats, nil
}

// GetUserMatches retrieves matches for a user
func (c *PostgresClient) GetUserMatches(ctx context.Context, userID string, limit, offset int) ([]Match, error) {
	query := `
		SELECT m.id, m.demo_id, m.map_name, m.match_date, m.score_t, m.score_ct,
		       m.winner_team, m.duration_seconds, m.server_name, m.tick_rate
		FROM fragger.matches m
		JOIN fragger.demos d ON m.demo_id = d.id
		WHERE d.user_id = $1
		ORDER BY m.match_date DESC
		LIMIT $2 OFFSET $3
	`

	rows, err := c.pool.Query(ctx, query, userID, limit, offset)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var matches []Match
	for rows.Next() {
		var m Match
		if err := rows.Scan(
			&m.ID, &m.DemoID, &m.MapName, &m.MatchDate,
			&m.ScoreT, &m.ScoreCT, &m.WinnerTeam,
			&m.Duration, &m.ServerName, &m.TickRate,
		); err != nil {
			return nil, err
		}
		matches = append(matches, m)
	}
	return matches, nil
}
