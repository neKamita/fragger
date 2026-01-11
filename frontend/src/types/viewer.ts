export interface Player {
  steamId: string;
  name: string;
  team: "CT" | "T";
  isAlive: boolean;
  hp: number;
  armor: number;
  hasHelmet: boolean;
  hasDefuseKit: boolean;
  money: number;
  position: { x: number; y: number; z: number };
  viewAngle: number; // Yaw
  weapons: {
    primary: string;
    secondary: string;
    knife: string;
    grenades: string[];
    active: string;
  };
  isCrouching: boolean;
  flashDuration: number;
}

export interface MatchTick {
  tick: number;
  players: Player[];
  events: GameEvent[];
  bomb?: {
    position: { x: number; y: number; z: number };
    isPlanted: boolean;
    isDefused: boolean;
    timer?: number;
  };
}

export interface GameEvent {
  type: "kill" | "bomb_plant" | "bomb_defuse" | "bomb_explode" | "grenade";
  tick: number;
  details: any;
}

export interface MatchMetadata {
  id: string;
  mapName: string; // e.g., "de_dust2"
  tickRate: number;
  rounds: Round[];
}

export interface Round {
  number: number;
  startTick: number;
  endTick: number;
  winner: "CT" | "T";
  reason: string;
}

export interface ViewerState {
  isPlaying: boolean;
  speed: number;
  currentTick: number;
  hoveredPlayerId: string | null;
}
