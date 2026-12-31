export type Glow = { x: number; y: number; strength: number };
export type Ring = { x: number; y: number; radius: number; power: number };
export type Colors = { bg: string; dim: string; second: string; lit: string };
export type Box = { left: number; top: number; right: number; bottom: number };
export type Cell = {
  x: number;
  y: number;
  weight: number;
  limit: number;
  phase: number;
  col: number;
  row: number;
};
export type Comb = { size: number; cells: Cell[] };

const SIZE = 128;
const ROOT = Math.sqrt(3);

// spread the cell across canva
const BAYER = [
  0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36,
  14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41,
  51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23,
  61, 29, 53, 21,
];

function randoms(seed: number, count: number) {
  let state = seed >>> 0;
  return Float32Array.from(
    { length: count },
    () => (state = (state * 1664525 + 1013904223) >>> 0) / 4294967296,
  );
}

function blur(from: Float32Array) {
  const to = new Float32Array(from.length);
  for (let y = 0; y < SIZE; y++)
    for (let x = 0; x < SIZE; x++) {
      let sum = 0;
      for (let dy = -1; dy <= 1; dy++)
        for (let dx = -1; dx <= 1; dx++)
          sum +=
            from[((y + dy + SIZE) % SIZE) * SIZE + ((x + dx + SIZE) % SIZE)];
      to[y * SIZE + x] = sum / 9;
    }
  return to;
}

function cloudMap() {
  const map = blur(blur(randoms(10407530, SIZE * SIZE)));
  let [low, high] = [Infinity, -Infinity];
  for (const value of map)
    [low, high] = [Math.min(low, value), Math.max(high, value)];
  return map.map((value) => (value - low) / (high - low || 1));
}

const wrap = (n: number) => ((n % SIZE) + SIZE) % SIZE;
const ease = (t: number) => t * t * (3 - 2 * t);
function sample(map: Float32Array, x: number, y: number) {
  const [left, top] = [Math.floor(x), Math.floor(y)];
  const [u, v] = [ease(x - left), ease(y - top)];
  const [x0, y0] = [wrap(left), wrap(top)];
  const [x1, y1] = [(x0 + 1) % SIZE, (y0 + 1) % SIZE];
  const upper = map[y0 * SIZE + x0] * (1 - u) + map[y0 * SIZE + x1] * u;
  const lower = map[y1 * SIZE + x0] * (1 - u) + map[y1 * SIZE + x1] * u;
  return upper * (1 - v) + lower * v;
}

const clamp = (n: number) => Math.min(1, Math.max(0, n));

function weigh(x: number, y: number, width: number, height: number, text: Box) {
  // measured from the middle of the text, so the open side fills up
  const middle = (text.left + text.right) / 2;
  const dx = (x - middle) / Math.max(middle, width / 2);
  const dy = (y / height) * 2 - 1;
  const edge = clamp((Math.sqrt(dx * dx + dy * dy * 0.82) - 0.42) / 0.85) ** 2;
  const away = Math.max(
    text.left - x,
    x - text.right,
    text.top - y,
    y - text.bottom,
    0,
  );
  return edge * clamp(away / 40) * Math.max(0.16, clamp((y - 24) / 130));
}

export function createComb(
  width: number,
  height: number,
  ratio: number,
  text: Box,
): Comb {
  const size = (width < 640 ? 6 : 9) * ratio;
  const grain = randoms(663316, 4096);
  const cells: Cell[] = [];
  for (let row = 0; row * size * 1.5 < height * ratio + size; row++)
    for (let col = 0; col * size * ROOT < width * ratio + size * ROOT; col++) {
      const [x, y] = [(col + (row % 2) / 2) * size * ROOT, row * size * 1.5];
      cells.push({
        x,
        y,
        col,
        row,
        weight: weigh(x / ratio, y / ratio, width, height, text),
        limit:
          0.78 * ((BAYER[(row & 7) * 8 + (col & 7)] + 0.5) / 64) +
          0.22 * grain[(row & 63) * 64 + (col & 63)],
        phase: grain[(row * 37 + col * 11) & 4095] * 6.283,
      });
    }
  return { size, cells };
}

const CORNERS = Array.from({ length: 6 }, (_, i) => [
  Math.sin((i * Math.PI) / 3),
  Math.cos((i * Math.PI) / 3),
]);
function trace(context: Path2D, x: number, y: number, size: number) {
  context.moveTo(x + CORNERS[0][0] * size, y + CORNERS[0][1] * size);
  for (let i = 1; i < 6; i++)
    context.lineTo(x + CORNERS[i][0] * size, y + CORNERS[i][1] * size);
  context.closePath();
}

//How far a point from the middle of a hexagon
const reach = (x: number, y: number) =>
  Math.max(Math.abs(y), Math.abs(y) / 2 + (Math.abs(x) * ROOT) / 2);

export function createField() {
  const clouds = cloudMap();

  return function draw(
    context: CanvasRenderingContext2D,
    { size, cells }: Comb,
    colors: Colors,
    seconds: number,
    glow: Glow,
    rings: Ring[],
  ) {
    context.fillStyle = colors.bg;
    context.fillRect(0, 0, context.canvas.width, context.canvas.height);
    const paths = {
      dim: new Path2D(),
      second: new Path2D(),
      lit: new Path2D(),
    };
    const far = 16 * size * (0.45 + 0.55 * glow.strength);

    for (const { x, y, col, row, weight, limit, phase } of cells) {
      let light = 0;
      if (weight > 0.002) {
        const [u, v] = [col / 9, row / 9];
        const cloud =
          0.6 * sample(clouds, u + seconds * 0.07, v - seconds * 0.03) +
          0.4 *
            sample(
              clouds,
              u * 0.55 - seconds * 0.04,
              v * 0.55 + seconds * 0.03,
            );
        light =
          weight *
          (0.3 +
            0.52 * cloud * cloud +
            0.09 * (1 + Math.sin(seconds * 0.6 + phase))) *
          0.62;
      }
      const distance = Math.hypot(x - glow.x, y - glow.y);
      const near =
        distance < far ? (1 - distance / far) ** 2 * glow.strength : 0;
      let ring = 0;
      for (const { x: cx, y: cy, radius, power } of rings)
        if (Math.abs(reach(x - cx, y - cy) - radius)< size * 0.8)
          ring = Math.max(ring, power);
      // Cell grows in and out soft no sudden blinks
      const grow = clamp((light + near * 0.6 + ring * 0.9 - limit) / 0.05);
      if (grow < 0.05) continue;
      const heat = Math.max(near, ring);
      trace(
        paths[heat > 0.34 ? "lit" : heat > 0.06 ? "second" : "dim"],
        x,
        y,
        size * 0.9 * grow,
      );
    }
    for (const kind of ["dim", "second", "lit"] as const) {
      context.fillStyle = colors[kind];
      context.fill(paths[kind]);
    }
  };
}
