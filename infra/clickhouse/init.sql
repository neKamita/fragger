-- ClickHouse DDL for Fragger

CREATE DATABASE IF NOT EXISTS fragger;

-- Table for storing every tick of a match (High Frequency Data)
-- Used for 2D Replay and Heatmaps
CREATE TABLE IF NOT EXISTS fragger.match_ticks
(
    match_id UUID,
    tick UInt32,
    round UInt8,
    steam_id UInt64,
    team String, -- 'T' or 'CT'
    pos_x Float32,
    pos_y Float32,
    pos_z Float32,
    view_yaw Float32,
    view_pitch Float32,
    velocity_x Float32,
    velocity_y Float32,
    velocity_z Float32,
    weapon_id UInt16,
    ammo UInt16,
    hp UInt8,
    armor UInt8,
    money UInt32,
    is_alive UInt8,
    is_flashed UInt8,
    flash_duration Float32
)
ENGINE = MergeTree()
PARTITION BY toYYYYMM(now())
ORDER BY (match_id, round, tick, steam_id)
SETTINGS index_granularity = 8192;

-- Table for Kill Events (Extended with all reference fields)
CREATE TABLE IF NOT EXISTS fragger.kill_events
(
    match_id UUID,
    tick UInt32,
    frame UInt32 DEFAULT 0,
    round UInt8,
    -- Killer info
    killer_steam_id UInt64,
    killer_name String DEFAULT '',
    killer_team String DEFAULT '',
    killer_x Float32,
    killer_y Float32,
    killer_z Float32,
    is_killer_airborne UInt8 DEFAULT 0,
    is_killer_blinded UInt8 DEFAULT 0,
    is_killer_controlling_bot UInt8 DEFAULT 0,
    -- Victim info
    victim_steam_id UInt64,
    victim_name String DEFAULT '',
    victim_team String DEFAULT '',
    victim_x Float32,
    victim_y Float32,
    victim_z Float32,
    is_victim_airborne UInt8 DEFAULT 0,
    is_victim_blinded UInt8 DEFAULT 0,
    is_victim_controlling_bot UInt8 DEFAULT 0,
    -- Assister info
    assister_steam_id UInt64,
    assister_name String DEFAULT '',
    assister_team String DEFAULT '',
    -- Weapon
    weapon String,
    weapon_id UInt16,
    weapon_type String DEFAULT '',
    -- Kill flags
    is_headshot UInt8,
    is_trade_kill UInt8,
    is_trade_death UInt8 DEFAULT 0,
    is_wallbang UInt8,
    is_flash_assist UInt8,
    is_no_scope UInt8 DEFAULT 0,
    is_through_smoke UInt8 DEFAULT 0,
    penetrated_objects UInt8 DEFAULT 0,
    -- Position
    distance Float32
)
ENGINE = MergeTree()
ORDER BY (match_id, round, tick);

-- Table for Clutch Events (1vX situations)
CREATE TABLE IF NOT EXISTS fragger.clutch_events
(
    match_id UUID,
    tick UInt32,
    frame UInt32 DEFAULT 0,
    round UInt8,
    clutcher_steam_id UInt64,
    clutcher_name String,
    clutcher_team String,
    opponent_count UInt8, -- 1 to 5
    has_won UInt8,
    clutcher_survived UInt8,
    clutcher_kill_count UInt8
)
ENGINE = MergeTree()
ORDER BY (match_id, round);

-- Table for Bomb Events
CREATE TABLE IF NOT EXISTS fragger.bomb_events
(
    match_id UUID,
    tick UInt32,
    round UInt8,
    event_type String, -- 'plant_start', 'planted', 'defuse_start', 'defused', 'exploded'
    player_steam_id UInt64,
    player_name String,
    player_team String,
    pos_x Float32,
    pos_y Float32,
    pos_z Float32,
    bomb_site String, -- 'A' or 'B'
    has_defuse_kit UInt8 DEFAULT 0,
    time_remaining Float32 DEFAULT 0
)
ENGINE = MergeTree()
ORDER BY (match_id, round, tick);

-- Table for Utility Events (grenades)
CREATE TABLE IF NOT EXISTS fragger.utility_events
(
    match_id UUID,
    tick UInt32,
    round UInt8,
    thrower_steam_id UInt64,
    thrower_name String DEFAULT '',
    thrower_team String DEFAULT '',
    utility_type String, -- 'smoke', 'flash', 'he', 'molotov', 'incendiary', 'decoy'
    throw_x Float32,
    throw_y Float32,
    throw_z Float32,
    land_x Float32,
    land_y Float32,
    land_z Float32,
    start_tick UInt32,
    end_tick UInt32,
    players_flashed UInt8 DEFAULT 0,
    enemies_flashed UInt8 DEFAULT 0,
    total_blind_time Float32 DEFAULT 0,
    damage_dealt UInt16 DEFAULT 0,
    players_damaged UInt8 DEFAULT 0,
    trajectory_json String DEFAULT ''
)
ENGINE = MergeTree()
ORDER BY (match_id, round, tick);

-- Table for Damage Events
CREATE TABLE IF NOT EXISTS fragger.damage_events
(
    match_id UUID,
    tick UInt32,
    round UInt8,
    attacker_steam_id UInt64,
    attacker_name String DEFAULT '',
    attacker_team String DEFAULT '',
    victim_steam_id UInt64,
    victim_name String DEFAULT '',
    victim_team String DEFAULT '',
    damage_amount UInt16,
    damage_armor UInt16,
    health_remaining UInt8 DEFAULT 0,
    armor_remaining UInt8 DEFAULT 0,
    weapon String,
    hitgroup String, -- 'head', 'chest', 'stomach', 'leftarm', 'rightarm', 'leftleg', 'rightleg'
    attacker_x Float32,
    attacker_y Float32,
    attacker_z Float32,
    victim_x Float32,
    victim_y Float32,
    victim_z Float32,
    is_friendly_fire UInt8 DEFAULT 0
)
ENGINE = MergeTree()
ORDER BY (match_id, round, tick);

-- Table for Round Data (aggregated per round)
CREATE TABLE IF NOT EXISTS fragger.round_data
(
    match_id UUID,
    round UInt8,
    winning_team String, -- 'T' or 'CT'
    winning_team_name String DEFAULT '',
    reason String, -- 'elimination', 'bomb_defused', 'bomb_exploded', 'time', 'surrender'
    start_tick UInt32 DEFAULT 0,
    end_tick UInt32 DEFAULT 0,
    freeze_time_end_tick UInt32 DEFAULT 0,
    duration_ticks UInt32,
    duration_seconds Float32,
    t_money_start UInt32,
    ct_money_start UInt32,
    t_equipment_value UInt32,
    ct_equipment_value UInt32,
    t_alive_end UInt8,
    ct_alive_end UInt8,
    is_pistol_round UInt8,
    is_eco_round UInt8,
    is_force_buy UInt8
)
ENGINE = MergeTree()
ORDER BY (match_id, round);

-- Table for Economy Events (per player per round)
CREATE TABLE IF NOT EXISTS fragger.economy_events
(
    match_id UUID,
    round UInt8,
    steam_id UInt64,
    player_name String DEFAULT '',
    team String,
    money_start UInt32,
    money_spent UInt32,
    money_end UInt32,
    equipment_value UInt32,
    has_helmet UInt8 DEFAULT 0,
    has_defuse_kit UInt8 DEFAULT 0,
    has_kevlar UInt8 DEFAULT 0,
    primary_weapon String DEFAULT '',
    secondary_weapon String DEFAULT '',
    grenade_count UInt8 DEFAULT 0,
    kills_reward UInt32,
    objectives_reward UInt32,
    buy_type String -- 'full_buy', 'force_buy', 'eco', 'half_buy', 'pistol'
)
ENGINE = MergeTree()
ORDER BY (match_id, round, steam_id);

