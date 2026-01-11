// Game event types for utility visualization, bomb, etc.

export interface GrenadeEvent {
  id: string;
  tick: number;
  type: "smoke" | "flash" | "molotov" | "incendiary" | "he" | "decoy";
  throwerSteamId: string;
  throwerTeam: "CT" | "T";
  startPosition: { x: number; y: number; z: number };
  endPosition: { x: number; y: number; z: number };
  startTick: number;
  endTick: number; // When effect ends
}

export interface BombEvent {
  id: string;
  tick: number;
  type:
    | "plant_start"
    | "plant_complete"
    | "defuse_start"
    | "defuse_complete"
    | "explode";
  position: { x: number; y: number; z: number };
  playerSteamId: string;
  site: "A" | "B";
}

export interface BombState {
  isPlanted: boolean;
  plantTick: number | null;
  position: { x: number; y: number; z: number } | null;
  site: "A" | "B" | null;
  defuserSteamId: string | null;
  defuseStartTick: number | null;
  hasKit: boolean;
}

/**
 * Game configuration - can be overridden by backend/demo data
 * Default values are CS2 standard, but server settings may vary
 */
export interface GameConfig {
  tickRate: number; // Usually 64 or 128
  bombTimerSeconds: number; // Usually 40
  defuseTimeKitSeconds: number; // Usually 5
  defuseTimeNoKitSeconds: number; // Usually 10
  smokeDurationSeconds: number; // Usually 17-18
  molotovDurationSeconds: number; // Usually 7
  utilityRadius: {
    smoke: number;
    molotov: number;
    incendiary: number;
    he: number;
    flash: number;
    decoy: number;
  };
}

// Default config (CS2 competitive defaults - can be overridden by backend)
export const DEFAULT_GAME_CONFIG: GameConfig = {
  tickRate: 64,
  bombTimerSeconds: 40,
  defuseTimeKitSeconds: 5,
  defuseTimeNoKitSeconds: 10,
  smokeDurationSeconds: 18,
  molotovDurationSeconds: 7,
  utilityRadius: {
    smoke: 144,
    molotov: 150,
    incendiary: 150,
    he: 350,
    flash: 100,
    decoy: 50,
  },
};

// Computed ticks (use these with config)
export function getBombTimerTicks(
  config: GameConfig = DEFAULT_GAME_CONFIG
): number {
  return config.bombTimerSeconds * config.tickRate;
}

export function getDefuseTimeTicks(
  hasKit: boolean,
  config: GameConfig = DEFAULT_GAME_CONFIG
): number {
  const seconds = hasKit
    ? config.defuseTimeKitSeconds
    : config.defuseTimeNoKitSeconds;
  return seconds * config.tickRate;
}

export function getSmokeDurationTicks(
  config: GameConfig = DEFAULT_GAME_CONFIG
): number {
  return config.smokeDurationSeconds * config.tickRate;
}

export function getMolotovDurationTicks(
  config: GameConfig = DEFAULT_GAME_CONFIG
): number {
  return config.molotovDurationSeconds * config.tickRate;
}

// Utility radius getter
export function getUtilityRadius(
  type: string,
  config: GameConfig = DEFAULT_GAME_CONFIG
): number {
  return config.utilityRadius[type as keyof typeof config.utilityRadius] || 100;
}

export function calculateBombTimeRemaining(
  currentTick: number,
  plantTick: number,
  config: GameConfig = DEFAULT_GAME_CONFIG
): number {
  const elapsed = currentTick - plantTick;
  const bombTimerTicks = config.bombTimerSeconds * config.tickRate;
  const remaining = bombTimerTicks - elapsed;
  return Math.max(0, remaining / config.tickRate);
}

export function calculateDefuseProgress(
  currentTick: number,
  defuseStartTick: number,
  hasKit: boolean,
  config: GameConfig = DEFAULT_GAME_CONFIG
): number {
  const defuseSeconds = hasKit
    ? config.defuseTimeKitSeconds
    : config.defuseTimeNoKitSeconds;
  const defuseTimeTicks = defuseSeconds * config.tickRate;
  const elapsed = currentTick - defuseStartTick;
  return Math.min(1, elapsed / defuseTimeTicks);
}

export function canDefuseInTime(
  bombTimeRemaining: number,
  defuseProgress: number,
  hasKit: boolean,
  config: GameConfig = DEFAULT_GAME_CONFIG
): boolean {
  const defuseTime = hasKit
    ? config.defuseTimeKitSeconds
    : config.defuseTimeNoKitSeconds;
  const timeNeeded = defuseTime * (1 - defuseProgress);
  return bombTimeRemaining >= timeNeeded;
}
