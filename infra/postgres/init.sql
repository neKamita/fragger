-- PostgreSQL DDL for Fragger Core

CREATE SCHEMA IF NOT EXISTS fragger;

-- Users table (authentication, profiles)
CREATE TABLE IF NOT EXISTS fragger.users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    steam_id BIGINT UNIQUE,
    username VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE,
    avatar_url VARCHAR(512),
    faceit_account VARCHAR(255),
    subscription_tier VARCHAR(32) DEFAULT 'free', -- free/premium/pro
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    last_login TIMESTAMP WITH TIME ZONE
);

-- Legacy players table for Steam profiles
CREATE TABLE IF NOT EXISTS fragger.players (
    steam_id BIGINT PRIMARY KEY,
    username VARCHAR(255),
    avatar_url VARCHAR(255),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Demos table (uploaded demo files)
CREATE TABLE IF NOT EXISTS fragger.demos (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES fragger.users(id),
    file_path VARCHAR(512) NOT NULL, -- S3/MinIO path
    file_size BIGINT,
    upload_date TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    parsing_status VARCHAR(32) DEFAULT 'pending', -- pending/processing/completed/failed
    map_name VARCHAR(64),
    match_date TIMESTAMP WITH TIME ZONE,
    parsed_at TIMESTAMP WITH TIME ZONE
);

-- Matches table (parsed match data)
CREATE TABLE IF NOT EXISTS fragger.matches (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    demo_id UUID REFERENCES fragger.demos(id),
    map_name VARCHAR(64),
    match_date TIMESTAMP WITH TIME ZONE,
    score_t INT,
    score_ct INT,
    total_rounds INT,
    duration_seconds INT,
    winner_team VARCHAR(16), -- 'T' or 'CT'
    game_mode VARCHAR(32),
    server_name VARCHAR(255),
    tick_rate INT DEFAULT 64,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Player match statistics
CREATE TABLE IF NOT EXISTS fragger.player_match_stats (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    match_id UUID REFERENCES fragger.matches(id),
    steam_id BIGINT,
    username VARCHAR(255),
    team VARCHAR(16),
    kills INT DEFAULT 0,
    deaths INT DEFAULT 0,
    assists INT DEFAULT 0,
    adr DECIMAL(5,2),
    kast DECIMAL(5,2),
    rating DECIMAL(4,2),
    headshot_count INT DEFAULT 0,
    first_kills INT DEFAULT 0,
    first_deaths INT DEFAULT 0,
    clutches_won INT DEFAULT 0,
    mvp_count INT DEFAULT 0
);

-- Bookmarks for replay viewer
CREATE TABLE IF NOT EXISTS fragger.bookmarks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    match_id UUID REFERENCES fragger.matches(id),
    user_id UUID REFERENCES fragger.users(id),
    tick_number INT NOT NULL,
    description VARCHAR(512),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_demos_user_id ON fragger.demos(user_id);
CREATE INDEX IF NOT EXISTS idx_matches_demo_id ON fragger.matches(demo_id);
CREATE INDEX IF NOT EXISTS idx_player_stats_match ON fragger.player_match_stats(match_id);
CREATE INDEX IF NOT EXISTS idx_player_stats_steam ON fragger.player_match_stats(steam_id);
CREATE INDEX IF NOT EXISTS idx_bookmarks_match ON fragger.bookmarks(match_id);
CREATE INDEX IF NOT EXISTS idx_bookmarks_user ON fragger.bookmarks(user_id);
