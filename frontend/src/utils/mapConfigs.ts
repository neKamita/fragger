/**
 * Complete map configurations from cs-demo-manager reference
 * Used for coordinate scaling from game world to radar image
 */

export interface MapConfig {
  name: string;
  posX: number;
  posY: number;
  scale: number;
  thresholdZ: number; // For multi-level maps (lower/upper)
  radarSize: number; // Usually 1024, some maps use 2048
  hasLowerLevel?: boolean;
}

// CS2 Maps (primary support)
export const CS2_MAPS: Record<string, MapConfig> = {
  cs_agency: {
    name: "cs_agency",
    posX: -2597,
    posY: 2079,
    scale: 4.1817436,
    thresholdZ: 0,
    radarSize: 1024,
  },
  cs_assault: {
    name: "cs_assault",
    posX: 4041,
    posY: 7838,
    scale: 4.6,
    thresholdZ: 0,
    radarSize: 1024,
  },
  cs_italy: {
    name: "cs_italy",
    posX: -2647,
    posY: 2592,
    scale: 4.6,
    thresholdZ: 0,
    radarSize: 1024,
  },
  cs_militia: {
    name: "cs_militia",
    posX: -1474,
    posY: 2296,
    scale: 4.5,
    thresholdZ: 25,
    radarSize: 1024,
    hasLowerLevel: true,
  },
  cs_office: {
    name: "cs_office",
    posX: -1838,
    posY: 1858,
    scale: 4.1,
    thresholdZ: 0,
    radarSize: 1024,
  },
  de_ancient: {
    name: "de_ancient",
    posX: -2953,
    posY: 2164,
    scale: 5,
    thresholdZ: 0,
    radarSize: 1024,
  },
  de_anubis: {
    name: "de_anubis",
    posX: -2796,
    posY: 3328,
    scale: 5.22,
    thresholdZ: 0,
    radarSize: 1024,
  },
  de_assembly: {
    name: "de_assembly",
    posX: 1628,
    posY: 4512,
    scale: 2.84,
    thresholdZ: 0,
    radarSize: 1024,
  },
  de_aztec: {
    name: "de_aztec",
    posX: -3200,
    posY: 2841,
    scale: 6,
    thresholdZ: 0,
    radarSize: 1024,
  },
  de_basalt: {
    name: "de_basalt",
    posX: -2345,
    posY: 2391,
    scale: 4.37,
    thresholdZ: 0,
    radarSize: 1024,
  },
  de_brewery: {
    name: "de_brewery",
    posX: -4122,
    posY: 4394,
    scale: 2.1820312,
    thresholdZ: 0,
    radarSize: 1024,
  },
  de_cache: {
    name: "de_cache",
    posX: -2000,
    posY: 3250,
    scale: 5.5,
    thresholdZ: 0,
    radarSize: 1024,
  },
  de_canals: {
    name: "de_canals",
    posX: -2496,
    posY: 1792,
    scale: 4,
    thresholdZ: 0,
    radarSize: 1024,
  },
  de_cbble: {
    name: "de_cbble",
    posX: -3840,
    posY: 3072,
    scale: 6,
    thresholdZ: 0,
    radarSize: 1024,
  },
  de_dogtown: {
    name: "de_dogtown",
    posX: -1741,
    posY: 3295,
    scale: 2.0323243,
    thresholdZ: 0,
    radarSize: 1024,
  },
  de_dust: {
    name: "de_dust",
    posX: -2850,
    posY: 4073,
    scale: 6,
    thresholdZ: 0,
    radarSize: 1024,
  },
  de_dust2: {
    name: "de_dust2",
    posX: -2476,
    posY: 3239,
    scale: 4.4,
    thresholdZ: 0,
    radarSize: 1024,
  },
  de_edin: {
    name: "de_edin",
    posX: -383,
    posY: 4420,
    scale: 4.803717,
    thresholdZ: 0,
    radarSize: 1024,
  },
  de_golden: {
    name: "de_golden",
    posX: -856,
    posY: 2399,
    scale: 4.506695,
    thresholdZ: 0,
    radarSize: 1024,
  },
  de_grail: {
    name: "de_grail",
    posX: -4395,
    posY: 4203,
    scale: 2.1756864,
    thresholdZ: 0,
    radarSize: 1024,
  },
  de_inferno: {
    name: "de_inferno",
    posX: -2087,
    posY: 3870,
    scale: 4.9,
    thresholdZ: 0,
    radarSize: 1024,
  },
  de_jura: {
    name: "de_jura",
    posX: -2126,
    posY: 2389,
    scale: 2.504188,
    thresholdZ: 0,
    radarSize: 1024,
  },
  de_memento: {
    name: "de_memento",
    posX: -2111,
    posY: 2534,
    scale: 3.9720395,
    thresholdZ: 0,
    radarSize: 1024,
  },
  de_mills: {
    name: "de_mills",
    posX: -4810,
    posY: -320,
    scale: 5.148437,
    thresholdZ: 0,
    radarSize: 1024,
  },
  de_mirage: {
    name: "de_mirage",
    posX: -3230,
    posY: 1713,
    scale: 5,
    thresholdZ: 0,
    radarSize: 1024,
  },
  de_nuke: {
    name: "de_nuke",
    posX: -3453,
    posY: 2887,
    scale: 7,
    thresholdZ: -495,
    radarSize: 1024,
    hasLowerLevel: true,
  },
  de_overpass: {
    name: "de_overpass",
    posX: -4831,
    posY: 1781,
    scale: 5.2,
    thresholdZ: 0,
    radarSize: 1024,
  },
  de_palacio: {
    name: "de_palacio",
    posX: -2443,
    posY: 1896,
    scale: 3.8676212,
    thresholdZ: 0,
    radarSize: 1024,
  },
  de_palais: {
    name: "de_palais",
    posX: -1353,
    posY: 2044,
    scale: 2.8003397,
    thresholdZ: 103,
    radarSize: 1024,
    hasLowerLevel: true,
  },
  de_rooftop: {
    name: "de_rooftop",
    posX: -1847,
    posY: 2301,
    scale: 1.914732,
    thresholdZ: 0,
    radarSize: 1024,
  },
  de_thera: {
    name: "de_thera",
    posX: -85,
    posY: 2261,
    scale: 4.846961,
    thresholdZ: -4,
    radarSize: 1024,
  },
  de_train: {
    name: "de_train",
    posX: -2308,
    posY: 2078,
    scale: 4.082077,
    thresholdZ: 0,
    radarSize: 1024,
  },
  de_vertigo: {
    name: "de_vertigo",
    posX: -3168,
    posY: 1762,
    scale: 4,
    thresholdZ: 11700,
    radarSize: 1024,
    hasLowerLevel: true,
  },
  de_whistle: {
    name: "de_whistle",
    posX: -1825,
    posY: 1104,
    scale: 2.8,
    thresholdZ: 0,
    radarSize: 1024,
  },
};

// Get map config by name (with fallback)
export function getMapConfig(mapName: string): MapConfig {
  // Normalize map name
  const normalizedName = mapName.toLowerCase().replace("workshop/", "").trim();

  // Try exact match first
  if (CS2_MAPS[normalizedName]) {
    return CS2_MAPS[normalizedName];
  }

  // Try partial match (e.g., "dust2" -> "de_dust2")
  const partialMatch = Object.keys(CS2_MAPS).find(
    (key) =>
      key.includes(normalizedName) ||
      normalizedName.includes(key.replace("de_", "").replace("cs_", ""))
  );

  if (partialMatch) {
    return CS2_MAPS[partialMatch];
  }

  // Fallback to de_dust2 config
  console.warn(
    `Map config not found for "${mapName}", using de_dust2 as fallback`
  );
  return CS2_MAPS["de_dust2"];
}

// Get radar image path
export function getMapRadarPath(mapName: string, isLowerLevel = false): string {
  const config = getMapConfig(mapName);
  const suffix = isLowerLevel && config.hasLowerLevel ? "_lower" : "";
  return `/assets/maps/${config.name}${suffix}.png`;
}

// Coordinate scaling (from cs-demo-manager reference)
export function getScaledCoordinateX(
  config: MapConfig,
  imageSize: number,
  xFromDemo: number
): number {
  const xForDefaultRadarWidth = (xFromDemo - config.posX) / config.scale;
  return (xForDefaultRadarWidth * imageSize) / config.radarSize;
}

export function getScaledCoordinateY(
  config: MapConfig,
  imageSize: number,
  yFromDemo: number
): number {
  const yForDefaultRadarHeight = (config.posY - yFromDemo) / config.scale;
  return (yForDefaultRadarHeight * imageSize) / config.radarSize;
}

// Check if player is on lower level (for multi-level maps)
export function isOnLowerLevel(config: MapConfig, zPosition: number): boolean {
  if (!config.hasLowerLevel) return false;
  return zPosition < config.thresholdZ;
}
