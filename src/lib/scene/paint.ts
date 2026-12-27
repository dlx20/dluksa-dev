import type { ScenePalette } from "./palettes";
import { FIGURE, CAT, SIGNS } from "./sprites";

// Paints the city in real pixels: one array entry for every square on screen.
// Layers from back to front: sky, clouds, city, train, foreground.

export type Paint = {
  width: number;
  height: number;
  frame(target: Uint32Array, tick: number): void; // tick counts eighths of a second
};
type Options = {
  ground: number; // row where the city ends
  floor: string; // color below that row, so the scene flows into the page
  people?: boolean; // the pole, the train, the cat and the one with the laptop
  outline?: boolean; // only the city: sky and clouds stay transparent
  disc?: { x: number; y: number; r: number }; // x and y as shares of the sky
};

// Tick rates. Everything slow, nothing smooth: it is pixel art
const CLOUD_EVERY = 14;
const WINDOW_EVERY = 11;
const TRAIN_EVERY = 210;
const TRAIN_LENGTH = 46;

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((n) => (n + 0.5) / 16);
const bayer = (x: number, y: number) => BAYER[(y & 3) * 4 + (x & 3)];

export const color = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
};

// Always the same city, in every theme and on every visit
function dice(seed: number) {
  return (low = 1, high?: number) => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    const share = ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    return high === undefined ? share * low : low + share * (high - low);
  };
}

export function paintScene(width: number, height: number, palette: ScenePalette, { ground, floor, people, outline, disc }: Options): Paint {
  const c = {
    sky: palette.sky.map(color),
    disc: palette.disc.map(color),
    cloud: palette.cloud.map(color),
    far: color(palette.far), mid: color(palette.mid),
    window: color(palette.window), windowOff: color(palette.windowOff),
    tower: palette.tower.map(color), neon: palette.neon.map(color),
    ink: color(palette.ink), rim: color(palette.rim), floor: color(floor),
  };
  const roll = dice(2026);
  const layer = (w = width) => new Uint32Array(w * height);
  const wide = width >= 200;
  // Heights are designed for a sky of 105 rows
  const scale = Math.min(1.15, Math.max(0.3, ground / 105));
  const tall = (n: number) => Math.max(1, Math.round(n * scale));

  const sky = layer();
  const city = layer();
  const near = layer();
  const dot = (target: Uint32Array, x: number, y: number, value: number) => {
    if (x >= 0 && y >= 0 && x < width && y < height) target[(y | 0) * width + (x | 0)] = value;
  };
  const box = (target: Uint32Array, x: number, y: number, w: number, h: number, value: number) => {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(target, x + i, y + j, value);
  };

  // ---------- sky ----------
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const t = Math.min(0.999, y / ground) * (c.sky.length - 1);
      const share = Math.min(1, Math.max(0, ((t % 1) - 0.5) * 2 + 0.5)); // flat bands, dithered where they meet
      sky[y * width + x] = c.sky[Math.floor(t) + (share > bayer(x, y) ? 1 : 0)];
    }
  const stars: number[] = [];
  if (palette.star) {
    const star = color(palette.star);
    for (let i = 0; i < (width * ground) / 260; i++) {
      const [x, y] = [Math.floor(roll(width)), Math.floor(roll(ground * 0.7) * roll(0.4, 1))];
      sky[y * width + x] = star;
      if (i % 3 === 0) stars.push(y * width + x);
    }
  }
  if (disc) {
    const [cx, cy, r] = [Math.round(disc.x * width), Math.round(disc.y * ground), Math.round(Math.min(disc.r * ground, width * 0.3))];
    for (let y = -r; y <= r; y++)
      for (let x = -r; x <= r; x++) {
        if (x * x + y * y > r * r + r * 0.6) continue;
        const low = (y / r) * 0.75 + 0.1;
        // Thin gaps near the bottom, as if haze lies in front
        if (y > r * 0.35 && (y - Math.round(r * 0.35)) % Math.max(4, Math.round(r / 5)) === 0) continue;
        dot(sky, cx + x, cy + y, c.disc[low > bayer(cx + x, cy + y) ? 1 : 0]);
      }
  }

  // ---------- clouds: round tops, flat bottoms ----------
  const loop = width + 60;
  const clouds = layer(loop);
  const cloud = (left: number, base: number, size: number) => {
    const bumps = Array.from({ length: 7 }, (_, i) => {
      const at = i / 6;
      return { x: at * size, r: Math.max(2, Math.sin((at * 0.86 + 0.07) * Math.PI) * size * roll(0.13, 0.25)), y: Math.sin(at * Math.PI) * size * roll(0.02, 0.16) };
    });
    for (let x = -4; x < size + 4; x++) {
      let top = 0;
      for (const bump of bumps) {
        const dx = x - bump.x;
        if (Math.abs(dx) < bump.r) top = Math.max(top, bump.y + Math.sqrt(bump.r * bump.r - dx * dx));
      }
      for (let up = 0; up < top; up++) {
        const y = Math.round(base - up);
        if (y < 0 || y >= height) continue;
        const at = (((left + x) % loop) + loop) % loop | 0;
        const depth = (top - up) / Math.max(5, size * 0.13);
        const tone = depth < 0.55 ? 2 : depth + bayer(at, y) * 0.9 < 2 ? 1 : 0;
        clouds[y * loop + at] = c.cloud[tone];
      }
    }
  };
  const share = wide ? [[0.3, 0.47, 0.12], [0.67, 0.86, 0.33], [0.86, 0.38, 0.1], [0.12, 0.27, 0.09]] : [[0.62, 0.8, 0.6], [0.55, 0.28, 0.26]];
  for (const [x, y, size] of share) cloud(x * width, y * ground, Math.min(size * width, ground * 1.1));

  // ---------- city ----------
  const windows: number[] = [];
  const house = (x: number, w: number, h: number, value: number, lit: number) => {
    box(city, x, ground - h, w, h, value);
    for (let j = 3; j < h - 1; j += 3)
      for (let i = 2; i < w - 1; i += 3) {
        if (roll() > lit * 1.7) continue;
        const [a, b] = [x + i, ground - h + j];
        if (a < 0 || a >= width) continue;
        dot(city, a, b, roll() < 0.6 ? c.window : c.windowOff);
        windows.push(b * width + a);
      }
  };
  // Mount Fuji, behind everything
  {
    const [cx, h, half] = [Math.round(width * (wide ? 0.235 : 0.34)), tall(50), tall(wide ? 78 : 62)];
    for (let x = -half; x <= half; x++) {
      const t = Math.abs(x) / half;
      const top = Math.round(h * Math.min(0.94, (1 - t) ** 1.55 * 1.06));
      const snow = tall(13) + ((x * 7) % 5) - Math.round(t * 44);
      for (let up = 0; up < top; up++) dot(city, cx + x, ground - 1 - up, up > top - 1 - Math.max(0, snow) ? c.cloud[2] : c.cloud[x > 0 && bayer(cx + x, up) > 0.5 ? 0 : 1]);
    }
  }
  for (let x = -4; x < width; ) {
    const w = Math.round(roll(6, 14));
    house(x, w, tall(roll(12, 27)), c.far, 0.12);
    x += w + Math.round(roll(-1, 2));
  }

  // The landmarks of Tokyo, all standing on the ground
  const line = (x1: number, y1: number, x2: number, y2: number, value: number, target = city) => {
    const steps = Math.max(1, Math.abs(x2 - x1), Math.abs(y2 - y1));
    for (let i = 0; i <= steps; i++) dot(target, Math.round(x1 + ((x2 - x1) * i) / steps), Math.round(y1 + ((y2 - y1) * i) / steps), value);
  };
  const shape = (x: number, h: number, half: (up: number) => number) => {
    for (let up = 0; up < h; up++) {
      const reach = half(up / h);
      for (let i = Math.round(-reach); i <= Math.round(reach); i++) dot(city, x + i, ground - 1 - up, c.far);
    }
  };
  const lights = (x: number, h: number, half: (up: number) => number, every: number) => {
    for (let up = 4; up < h - 4; up += every)
      for (let i = -Math.round(half(up / h)) + 1; i < half(up / h) - 0.5; i += 2)
        if (roll() < 0.3) {
          const [a, b] = [x + i, ground - 1 - up];
          dot(city, a, b, c.window);
          if (a >= 0 && a < width) windows.push(b * width + a);
        }
  };
  const landmarks = {
    tokyoTower(x: number) {
      const h = tall(72);
      const half = (up: number) => 0.4 + tall(12) * (1 - up) ** 2.4;
      for (let up = 0; up < h; up++) {
        const reach = Math.round(half(up / h));
        const row = ground - 1 - up;
        // Steel: two edges, crossed bracing between them, an arch at the foot
        for (let i = -reach; i <= reach; i++) {
          const edge = Math.abs(i) >= reach - (reach > 5 ? 1 : 0);
          const brace = up > h * 0.13 && ((i + up) % 4 === 0 || (i - up) % 4 === 0);
          if (edge || brace || reach < 2) dot(city, x + i, row, Math.floor(up / Math.max(4, tall(9))) % 2 && reach < 4 ? c.tower[1] : c.tower[0]);
        }
      }
      const deck = (at: number, reach: number, high: number) => {
        box(city, x - reach, ground - Math.round(h * at) - high, reach * 2 + 1, high, c.tower[0]);
        box(city, x - reach + 1, ground - Math.round(h * at) - high + 1, reach * 2 - 1, 1, c.tower[1]);
      };
      deck(0.4, tall(6), Math.max(3, tall(5)));
      deck(0.68, Math.max(2, tall(3)), 3);
      dot(city, x, ground - h - 1, c.tower[1]);
    },
    skytree(x: number) {
      const h = tall(94);
      const half = (up: number) => (up < 0.68 ? tall(5) * (1 - up * 0.85) : up < 0.8 ? 1 : 0);
      shape(x, h, half);
      for (let up = 3; up < h * 0.55; up += 3) for (const side of [-1, 1]) dot(city, x + side * Math.round(half(up / h) * Math.abs(Math.sin(up / 5))), ground - 1 - up, c.windowOff);
      for (const [at, reach] of [[0.56, 5], [0.7, 4]]) {
        const w = Math.max(2, tall(reach));
        const y = ground - Math.round(h * at);
        box(city, x - w, y - 3, w * 2 + 1, 2, c.far);
        box(city, x - w + 1, y - 1, w * 2 - 1, 2, c.far);
        for (let i = -w + 1; i < w; i += 2) dot(city, x + i, y - 2, c.neon[0]);
      }
      dot(city, x, ground - h, c.neon[1]);
    },
    // Five roofs with raised corners
    pagoda(x: number) {
      const step = Math.max(4, tall(7));
      for (let floor = 0; floor < 5; floor++) {
        const y = ground - tall(10) - (floor + 1) * step;
        const reach = Math.max(3, tall(12 - floor * 1.3));
        box(city, x - reach + 3, y + 2, (reach - 3) * 2 + 1, step - 1, c.far);
        box(city, x - reach + 2, y, (reach - 2) * 2 + 1, 1, c.far);
        box(city, x - reach, y + 1, reach * 2 + 1, 1, c.far);
        for (const side of [-1, 1]) dot(city, x + side * (reach + 1), y, c.far);
        for (let i = -reach + 5; i <= reach - 5; i += 3) dot(city, x + i, y + 4, c.window);
      }
      box(city, x - tall(9), ground - tall(12), tall(18) + 1, tall(12), c.far);
      line(x, ground - tall(10) - 5 * step - tall(9), x, ground - tall(10) - 5 * step, c.far);
      for (let i = 2; i < tall(7); i += 2) box(city, x - 1, ground - tall(10) - 5 * step - i, 3, 1, c.far);
    },
    // The city hall in Shinjuku: one body, two towers
    cityHall(x: number) {
      const [w, body, h] = [tall(11), tall(34), tall(56)];
      box(city, x - w, ground - body, w * 2 + 1, body, c.far);
      for (const side of [-1, 1]) {
        const at = x + side * Math.round(w * 0.6);
        const reach = Math.max(1, tall(3.5));
        box(city, at - reach, ground - h, reach * 2 + 1, h, c.far);
        box(city, at - reach + 1, ground - h - 2, 2, 2, c.far);
        box(city, at + reach - 2, ground - h - 2, 2, 2, c.far);
        dot(city, at, ground - h - 1, c.neon[1]);
      }
      lights(x, body, () => w, 3);
    },
    // The cocoon tower: a curved body wrapped in white lines
    cocoon(x: number) {
      const h = tall(52);
      const half = (up: number) => tall(8) * Math.sqrt(Math.max(0, 1 - (Math.max(0, up - 0.3) / 0.71) ** 2)) * (0.8 + 0.2 * Math.min(1, up / 0.3));
      shape(x, h, half);
      for (let up = 2; up < h - 3; up++)
        for (let i = -Math.round(half(up / h)) + 1; i < half(up / h) - 0.5; i++) if ((i * 2 + up) % 9 === 0 || (i * 2 - up) % 9 === 0) dot(city, x + i, ground - 1 - up, c.windowOff);
    },
  };
  const places: [keyof typeof landmarks, number][] = wide
    ? [["tokyoTower", 0.145], ["pagoda", 0.36], ["cityHall", 0.665], ["skytree", 0.785], ["cocoon", 0.93]]
    : [["tokyoTower", 0.15], ["pagoda", 0.45], ["skytree", 0.74], ["cocoon", 0.95]];
  for (const [name, x] of places) landmarks[name](Math.round(x * width));

  for (let x = -3; x < width; ) {
    const w = Math.round(roll(8, 17));
    house(x, w, tall(roll(9, 19)), c.mid, 0.2);
    if (roll() < 0.4) box(city, x + 2, ground - tall(19) - 1, 1, 6, c.mid);
    x += w;
  }
  // Neon signs above the roofs. Too small to read in the little pictures
  if (scale > 0.7) {
    const signs: [string, number, number][] = wide ? [["cafe", 0.29, 0], ["ramen", 0.595, 1], ["sushi", 0.725, 2]] : [["ramen", 0.6, 1]];
    for (const [name, at, tint] of signs) {
      const letters = SIGNS[name];
      const h = letters.length * 6 + 3;
      const x = Math.round(width * at);
      const y = ground - tall(14) - h;
      box(city, x - 2, y + 4, 13, ground - y, c.mid);
      box(city, x, y, 9, h, c.neon[tint]);
      box(city, x + 1, y + 1, 7, h - 2, c.ink);
      letters.forEach((rows, index) => rows.forEach((row, j) => [...row].forEach((mark, i) => mark === "#" && dot(city, x + 2 + i, y + 2 + index * 6 + j, c.neon[tint]))));
    }
  }
  // Viaduct, with the arches cut out
  const deck = ground - Math.max(5, tall(10));
  box(city, 0, deck, width, ground - deck, c.mid);
  box(city, 0, deck, width, 1, c.windowOff);
  for (let x = 4; x < width; x += 13)
    for (let i = 0; i < 9; i++)
      for (let y = deck + 3 + Math.round(4.5 - Math.sqrt(Math.max(0, 20.25 - (i - 4) ** 2))); y < ground; y++) dot(city, x + i, y, c.far);

  // ---------- foreground ----------
  const sprite = (rows: string[], x: number, y: number) =>
    rows.forEach((row, j) =>
      [...row].forEach((mark, i) => {
        const value = { "#": c.ink, o: c.rim, w: c.window }[mark];
        if (value) dot(near, x + i, y + j, value);
      }),
    );
  const place = { figure: Math.round(width * (wide ? 0.875 : 0.86)) - 10, cat: Math.round(width * 0.822) };
  const wires: [number, number][] = [];
  if (people) {
    const wire = (x1: number, y1: number, x2: number, y2: number, sag: number) => {
      for (let x = Math.round(x1); x <= x2; x++) {
        const t = (x - x1) / (x2 - x1);
        const y = Math.round(y1 + (y2 - y1) * t + sag * 4 * t * (1 - t));
        dot(near, x, y, c.ink);
        wires.push([x, y]);
      }
    };
    if (wide) {
      const x = Math.round(width * 0.055);
      const top = ground - tall(84);
      for (const [dy, end] of [[5, 0.2], [13, 0.27]] as const) {
        wire(x + 9, top + dy, width + 30, ground * end - 12, ground * 0.2);
        wire(-30, top + dy + 8, x - 7, top + dy, 6);
      }
      box(near, x, top, 2, ground - top, c.ink);
      box(near, x + 2, top + 4, 1, ground - top - 4, c.rim);
      for (const dy of [5, 13]) {
        box(near, x - 8, top + dy + 1, 18, 1, c.ink);
        for (const i of [-8, -4, 5, 9]) box(near, x + i, top + dy - 1, 1, 2, c.ink);
      }
      box(near, x - 4, top + 20, 4, 8, c.ink);
      box(near, x - 5, top + 21, 1, 6, c.rim);
      // Railing behind the two on the right
      const from = Math.round(width * 0.945);
      box(near, from, ground - 9, width - from, 1, c.ink);
      box(near, from, ground - 5, width - from, 1, c.ink);
      for (let i = from; i < width; i += 7) box(near, i, ground - 9, 1, 9, c.ink);
    }
    sprite(FIGURE[0], place.figure, ground - FIGURE[0].length);
    if (wide) sprite(CAT[0], place.cat, ground - CAT[0].length);
  }
  for (let y = ground; y < height; y++) for (let x = 0; x < width; x++) near[y * width + x] = c.floor;
  box(near, 0, ground, width, 1, c.rim);
  for (let y = 1; y < 5; y++) for (let x = 0; x < width; x++) if (bayer(x, ground + y) > y / 5) dot(near, x, ground + y, c.ink);

  // ---------- what moves ----------
  const drift = palette.drift ? color(palette.drift) : 0;
  const rain = palette.rain;
  const bits = Array.from({ length: drift ? Math.round(width / (palette.rain ? 16 : 22)) : 0 }, () => ({ x: roll(width), y: roll(ground), v: roll(0.5, 1) }));
  let shown = 0;

  return {
    width,
    height,
    frame(target, tick) {
      const shift = Math.floor(tick / CLOUD_EVERY) % loop;
      const run = (tick + 120) % TRAIN_EVERY;
      const head = run * 4 - TRAIN_LENGTH;
      while (shown < Math.floor(tick / WINDOW_EVERY) && windows.length) {
        const at = windows[(shown * 37) % windows.length];
        city[at] = city[at] === c.window ? c.windowOff : c.window;
        shown++;
      }
      for (let y = 0; y < height; y++) {
        const row = y * width;
        const under = y - (deck - 5);
        for (let x = 0; x < width; x++) {
          const at = row + x;
          let value = near[at];
          if (!value && people && under >= 0 && under < 5) {
            const car = x - head;
            if (car >= 0 && car < TRAIN_LENGTH && car % 15 !== 14) value = (under === 1 || under === 2) && car % 3 !== 2 ? c.window : c.ink;
          }
          target[at] = value || city[at] || (outline ? 0 : clouds[y * loop + ((x + shift) % loop)] || sky[at]);
        }
      }
      if (!people) return;
      stars.forEach((at, i) => {
        if ((tick + i * 17) % 97 < 5 && target[at] === sky[at]) target[at] = c.sky[1];
      });
      for (const bit of bits) {
        const x = Math.floor(bit.x + (rain ? tick * 0.8 : tick * 0.45 + Math.sin(tick * 0.08 + bit.y) * 3)) % width;
        const y = Math.floor(bit.y + tick * bit.v * (rain ? 3.2 : 0.35)) % ground;
        dot(target, x, y, drift);
        if (rain) dot(target, x, y - 1, drift);
        else if (tick + Math.floor(bit.y) & 8) dot(target, x + 1, y, drift);
      }
      // The scarf and the tail swap between two drawings
      const swap = (rows: string[][], x: number, every: number) => {
        const still = Math.floor(tick / every) % 2 === 0;
        if (still) return;
        const top = ground - rows[0].length;
        rows[1].forEach((row, j) =>
          [...row].forEach((mark, i) => {
            if (rows[0][j][i] === mark || x + i >= width) return;
            const at = (top + j) * width + x + i;
            target[at] = { "#": c.ink, o: c.rim, w: c.window }[mark] ?? (city[at] || clouds[(top + j) * loop + ((x + i + shift) % loop)] || sky[at]);
          }),
        );
      };
      swap(FIGURE, place.figure, 9);
      if (wide) swap(CAT, place.cat, 13);
    },
  };
}
