/**
 * Heatmap Generator Utility
 * Generates heatmap data from position arrays using Gaussian blur
 */

export interface HeatmapPoint {
  x: number;
  y: number;
  weight?: number;
}

export interface HeatmapConfig {
  width: number;
  height: number;
  radius: number; // Blur radius
  maxIntensity?: number; // For normalization
  gradient?: Record<number, string>; // 0-1 color stops
}

export const DEFAULT_GRADIENT: Record<number, string> = {
  0.0: "rgba(0, 0, 255, 0)", // Transparent blue
  0.25: "rgba(0, 0, 255, 0.5)", // Blue
  0.5: "rgba(0, 255, 0, 0.7)", // Green
  0.75: "rgba(255, 255, 0, 0.8)", // Yellow
  1.0: "rgba(255, 0, 0, 0.9)", // Red
};

/**
 * Generate heatmap intensity grid from points
 */
export function generateHeatmapGrid(
  points: HeatmapPoint[],
  config: HeatmapConfig
): Float32Array {
  const { width, height, radius } = config;
  const grid = new Float32Array(width * height);

  // Pre-calculate Gaussian kernel
  const kernel = createGaussianKernel(radius);

  // Add each point to the grid with Gaussian blur
  for (const point of points) {
    const weight = point.weight || 1;
    const centerX = Math.floor(point.x);
    const centerY = Math.floor(point.y);

    // Apply kernel around point
    for (let ky = -radius; ky <= radius; ky++) {
      for (let kx = -radius; kx <= radius; kx++) {
        const px = centerX + kx;
        const py = centerY + ky;

        if (px >= 0 && px < width && py >= 0 && py < height) {
          const kernelValue =
            kernel[(ky + radius) * (radius * 2 + 1) + (kx + radius)];
          grid[py * width + px] += weight * kernelValue;
        }
      }
    }
  }

  return grid;
}

/**
 * Create Gaussian kernel for blur
 */
function createGaussianKernel(radius: number): Float32Array {
  const size = radius * 2 + 1;
  const kernel = new Float32Array(size * size);
  const sigma = radius / 3;
  const sigma2 = 2 * sigma * sigma;
  let sum = 0;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dx = x - radius;
      const dy = y - radius;
      const value = Math.exp(-(dx * dx + dy * dy) / sigma2);
      kernel[y * size + x] = value;
      sum += value;
    }
  }

  // Normalize
  for (let i = 0; i < kernel.length; i++) {
    kernel[i] /= sum;
  }

  return kernel;
}

/**
 * Normalize grid values to 0-1 range
 */
export function normalizeGrid(
  grid: Float32Array,
  maxIntensity?: number
): Float32Array {
  const normalized = new Float32Array(grid.length);
  const max = maxIntensity || Math.max(...grid);

  if (max === 0) return normalized;

  for (let i = 0; i < grid.length; i++) {
    normalized[i] = Math.min(1, grid[i] / max);
  }

  return normalized;
}

/**
 * Render heatmap to canvas
 */
export function renderHeatmapToCanvas(
  ctx: CanvasRenderingContext2D,
  grid: Float32Array,
  width: number,
  height: number,
  gradient: Record<number, string> = DEFAULT_GRADIENT
): void {
  const imageData = ctx.createImageData(width, height);
  const data = imageData.data;

  // Create gradient lookup (256 entries)
  const gradientLookup = createGradientLookup(gradient);

  for (let i = 0; i < grid.length; i++) {
    const intensity = Math.floor(grid[i] * 255);
    const color = gradientLookup[intensity];

    const pixelIndex = i * 4;
    data[pixelIndex] = color.r;
    data[pixelIndex + 1] = color.g;
    data[pixelIndex + 2] = color.b;
    data[pixelIndex + 3] = color.a;
  }

  ctx.putImageData(imageData, 0, 0);
}

interface RGBA {
  r: number;
  g: number;
  b: number;
  a: number;
}

/**
 * Create 256-entry gradient lookup table
 */
function createGradientLookup(gradient: Record<number, string>): RGBA[] {
  const lookup: RGBA[] = new Array(256);
  const stops = Object.keys(gradient)
    .map(Number)
    .sort((a, b) => a - b);

  for (let i = 0; i < 256; i++) {
    const t = i / 255;

    // Find surrounding stops
    let lowStop = 0;
    let highStop = 1;

    for (let j = 0; j < stops.length - 1; j++) {
      if (t >= stops[j] && t <= stops[j + 1]) {
        lowStop = stops[j];
        highStop = stops[j + 1];
        break;
      }
    }

    const lowColor = parseColor(gradient[lowStop]);
    const highColor = parseColor(gradient[highStop]);
    const ratio =
      highStop === lowStop ? 0 : (t - lowStop) / (highStop - lowStop);

    lookup[i] = {
      r: Math.round(lowColor.r + (highColor.r - lowColor.r) * ratio),
      g: Math.round(lowColor.g + (highColor.g - lowColor.g) * ratio),
      b: Math.round(lowColor.b + (highColor.b - lowColor.b) * ratio),
      a: Math.round((lowColor.a + (highColor.a - lowColor.a) * ratio) * 255),
    };
  }

  return lookup;
}

/**
 * Parse rgba string to components
 */
function parseColor(color: string): RGBA {
  const match = color.match(
    /rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/
  );
  if (match) {
    return {
      r: parseInt(match[1]),
      g: parseInt(match[2]),
      b: parseInt(match[3]),
      a: match[4] ? parseFloat(match[4]) : 1,
    };
  }
  return { r: 0, g: 0, b: 0, a: 0 };
}

/**
 * Convert world coordinates to heatmap grid coordinates
 */
export function worldToHeatmap(
  worldX: number,
  worldY: number,
  mapPosX: number,
  mapPosY: number,
  mapScale: number,
  gridWidth: number,
  gridHeight: number
): { x: number; y: number } {
  const scaledX = (worldX - mapPosX) / mapScale;
  const scaledY = (mapPosY - worldY) / mapScale;

  return {
    x: (scaledX / 1024) * gridWidth,
    y: (scaledY / 1024) * gridHeight,
  };
}
