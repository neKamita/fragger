// Weapon icon mapping from cs-demo-manager reference
// SVG files are located in /assets/icons/weapons/

export type WeaponName =
  | "ak47"
  | "awp"
  | "m4a1"
  | "m4a4"
  | "deagle"
  | "usp"
  | "glock"
  | "knife"
  | "aug"
  | "famas"
  | "galil"
  | "sg553"
  | "ssg08"
  | "scar20"
  | "g3sg1"
  | "mac10"
  | "mp5"
  | "mp7"
  | "mp9"
  | "p90"
  | "bizon"
  | "ump45"
  | "mag7"
  | "nova"
  | "sawedoff"
  | "xm1014"
  | "m249"
  | "negev"
  | "p250"
  | "fiveseven"
  | "tec9"
  | "cz75"
  | "dualelite"
  | "revolver"
  | "p2000"
  | "flashbang"
  | "hegrenade"
  | "smokegrenade"
  | "molotov"
  | "incgrenade"
  | "decoy"
  | "zeus"
  | "bomb"
  | "world"
  | "unknown";

// Map weapon names to SVG file paths
export const WEAPON_ICON_PATHS: Record<string, string> = {
  ak47: "/assets/icons/weapons/ak47-icon.svg",
  awp: "/assets/icons/weapons/awp-icon.svg",
  m4a1: "/assets/icons/weapons/m4a1-icon.svg",
  m4a1_silencer: "/assets/icons/weapons/m4a1-icon.svg",
  m4a4: "/assets/icons/weapons/m4a4-icon.svg",
  deagle: "/assets/icons/weapons/deagle-icon.svg",
  desert_eagle: "/assets/icons/weapons/deagle-icon.svg",
  usp: "/assets/icons/weapons/usps-icon.svg",
  usp_silencer: "/assets/icons/weapons/usps-icon.svg",
  hkp2000: "/assets/icons/weapons/p2000-icon.svg",
  p2000: "/assets/icons/weapons/p2000-icon.svg",
  glock: "/assets/icons/weapons/glock-icon.svg",
  knife: "/assets/icons/weapons/knife-icon.svg",
  knife_t: "/assets/icons/weapons/knife-icon.svg",
  knife_ct: "/assets/icons/weapons/knife-icon.svg",
  aug: "/assets/icons/weapons/aug-icon.svg",
  famas: "/assets/icons/weapons/famas-icon.svg",
  galilar: "/assets/icons/weapons/galilar-icon.svg",
  galil: "/assets/icons/weapons/galilar-icon.svg",
  sg556: "/assets/icons/weapons/sg553-icon.svg",
  sg553: "/assets/icons/weapons/sg553-icon.svg",
  ssg08: "/assets/icons/weapons/ssg08-icon.svg",
  scout: "/assets/icons/weapons/ssg08-icon.svg",
  scar20: "/assets/icons/weapons/scar20-icon.svg",
  g3sg1: "/assets/icons/weapons/g3sg1-icon.svg",
  mac10: "/assets/icons/weapons/mac10-icon.svg",
  mp5sd: "/assets/icons/weapons/mp5sd-icon.svg",
  mp5: "/assets/icons/weapons/mp5sd-icon.svg",
  mp7: "/assets/icons/weapons/mp7-icon.svg",
  mp9: "/assets/icons/weapons/mp9-icon.svg",
  p90: "/assets/icons/weapons/p90-icon.svg",
  bizon: "/assets/icons/weapons/bizon-icon.svg",
  ump45: "/assets/icons/weapons/ump45-icon.svg",
  mag7: "/assets/icons/weapons/mag7-icon.svg",
  nova: "/assets/icons/weapons/nova-icon.svg",
  sawedoff: "/assets/icons/weapons/sawed-off-icon.svg",
  xm1014: "/assets/icons/weapons/xm1014-icon.svg",
  m249: "/assets/icons/weapons/m249-icon.svg",
  negev: "/assets/icons/weapons/negev-icon.svg",
  p250: "/assets/icons/weapons/p250-icon.svg",
  fiveseven: "/assets/icons/weapons/five-seven-icon.svg",
  tec9: "/assets/icons/weapons/tec9-icon.svg",
  cz75a: "/assets/icons/weapons/cz75a-icon.svg",
  cz75: "/assets/icons/weapons/cz75a-icon.svg",
  elite: "/assets/icons/weapons/dual-elite-icon.svg",
  dualberettas: "/assets/icons/weapons/dual-elite-icon.svg",
  revolver: "/assets/icons/weapons/revolver-icon.svg",
  flashbang: "/assets/icons/weapons/flashbang-icon.svg",
  hegrenade: "/assets/icons/weapons/he-grenade-icon.svg",
  smokegrenade: "/assets/icons/weapons/smoke-grenade-icon.svg",
  smoke: "/assets/icons/weapons/smoke-grenade-icon.svg",
  molotov: "/assets/icons/weapons/molotov-icon.svg",
  incgrenade: "/assets/icons/weapons/incendiary-grenade-icon.svg",
  decoy: "/assets/icons/weapons/decoy-icon.svg",
  taser: "/assets/icons/weapons/zeus-icon.svg",
  zeus: "/assets/icons/weapons/zeus-icon.svg",
  c4: "/assets/icons/weapons/bomb-icon.svg",
  bomb: "/assets/icons/weapons/bomb-icon.svg",
  world: "/assets/icons/weapons/world-icon.svg",
  inferno: "/assets/icons/weapons/molotov-icon.svg",
};

export function getWeaponIconPath(weaponName: string): string {
  const normalizedName = weaponName.toLowerCase().replace("weapon_", "");
  return (
    WEAPON_ICON_PATHS[normalizedName] || "/assets/icons/weapons/knife-icon.svg"
  );
}

// For map coordinate scaling (from cs-demo-manager reference)
export interface MapConfig {
  posX: number;
  posY: number;
  scale: number;
  radarSize: number;
}

export const MAP_CONFIGS: Record<string, MapConfig> = {
  de_dust2: { posX: -2476, posY: 3239, scale: 4.4, radarSize: 1024 },
  de_mirage: { posX: -3230, posY: 1713, scale: 5.0, radarSize: 1024 },
  de_inferno: { posX: -2087, posY: 3870, scale: 4.9, radarSize: 1024 },
  de_nuke: { posX: -3453, posY: 2887, scale: 7.0, radarSize: 1024 },
  de_ancient: { posX: -2953, posY: 2164, scale: 5.0, radarSize: 1024 },
  de_anubis: { posX: -2796, posY: 3328, scale: 5.22, radarSize: 1024 },
  de_vertigo: { posX: -3168, posY: 1762, scale: 4.0, radarSize: 1024 },
  de_overpass: { posX: -4831, posY: 1781, scale: 5.2, radarSize: 1024 },
  de_train: { posX: -2477, posY: 2392, scale: 4.7, radarSize: 1024 },
  cs_office: { posX: -1838, posY: 1858, scale: 4.1, radarSize: 1024 },
};

// Coordinate scaling (from cs-demo-manager)
export function getScaledCoordinateX(
  map: MapConfig,
  imageSize: number,
  xFromDemo: number
): number {
  const xForDefaultRadarWidth = (xFromDemo - map.posX) / map.scale;
  return (xForDefaultRadarWidth * imageSize) / map.radarSize;
}

export function getScaledCoordinateY(
  map: MapConfig,
  imageSize: number,
  yFromDemo: number
): number {
  const yForDefaultRadarHeight = (map.posY - yFromDemo) / map.scale;
  return (yForDefaultRadarHeight * imageSize) / map.radarSize;
}
