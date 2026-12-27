// A small spacecraft and the maths to draw it from any angle.
type Vec3 = [number, number, number];
export type Attitude = { roll: number; pitch: number; yaw: number }; // degrees
export type Point = { x: number; y: number };
type Line = [Point, Point];
export type Face = { points: Point[]; depth: number; light: number; edges: Line[]; lines: Line[] };

const rad = (degrees: number) => (degrees * Math.PI) / 180;

// Roll about x, then pitch about y, then yaw about z. The camera looks along -y
const rotate = ([x, y, z]: Vec3, { roll, pitch, yaw }: Attitude): Vec3 => {
  const [cr, sr, cp, sp, cy, sy] = [roll, pitch, yaw].flatMap((a) => [Math.cos(rad(a)), Math.sin(rad(a))]);
  const [y1, z1] = [y * cr - z * sr, y * sr + z * cr];
  const [x2, z2] = [x * cp + z1 * sp, -x * sp + z1 * cp];
  return [x2 * cy - y1 * sy, x2 * sy + y1 * cy, z2];
};

export const VIEW = { width: 400, height: 340, top: 30 };
const SIZE = 400;
const CAMERA = 9;
const round = (n: number) => Math.round(n * 100) / 100;

// Pinhole camera: further away means smaller
const project = ([x, y, z]: Vec3): Point => {
  const scale = 640 / (CAMERA - y);
  return { x: round(SIZE / 2 + x * scale), y: round(SIZE / 2 - z * scale) };
};

const box = (w: number, d: number, h: number): Vec3[] =>
  [-1, 1].flatMap((z) => [[-w, -d, z * h], [w, -d, z * h], [w, d, z * h], [-w, d, z * h]] as Vec3[]);

const BODY = box(0.62, 0.62, 0.8);
const BODY_FACES = [[0, 1, 2, 3], [4, 5, 6, 7], [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]];

const panel = (side: 1 | -1): Vec3[] => [
  [side * 0.92, 0, -0.48],
  [side * 2.45, 0, -0.48],
  [side * 2.45, 0, 0.48],
  [side * 0.92, 0, 0.48],
];
const PANELS = [panel(-1), panel(1)];

const circle = (radius: number, z: number, count = 20): Vec3[] =>
  Array.from({ length: count }, (_, i) => {
    const angle = (i / count) * 2 * Math.PI;
    return [radius * Math.cos(angle), radius * Math.sin(angle), z];
  });
const DISH = circle(0.52, 1.28);
const NOZZLE = circle(0.3, -1.08);

const LIGHT: Vec3 = [-0.48, 0.6, 0.64]; // from the upper left, towards the viewer

// How bright a flat face is: 0 facing away from the light, 1 facing it
const brightness = ([a, b, c]: Vec3[]) => {
  const [u, v] = [b, c].map((p) => p.map((n, i) => n - a[i]));
  const normal = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
  const facing = normal[1] < 0 ? -1 : 1; // always the side we can see
  const dot = normal.reduce((sum, n, i) => sum + n * LIGHT[i], 0);
  return Math.max(0, (dot * facing) / Math.hypot(...normal));
};

const mix = (a: Vec3, b: Vec3, t: number): Vec3 => [0, 1, 2].map((i) => a[i] + (b[i] - a[i]) * t) as Vec3;

const HALF: Vec3 = [0.62, 0.62, 0.8]; // half the size of the body

// Is something between this point and the camera? Both are in the spacecraft's own axes
function isHidden(point: Vec3, camera: Vec3) {
  // Body: the part of the line that is inside the box on all three axes
  let enter = 0.001;
  let leave = 1;
  for (const i of [0, 1, 2]) {
    const step = camera[i] - point[i];
    const [a, b] = [(-HALF[i] - point[i]) / step, (HALF[i] - point[i]) / step];
    enter = Math.max(enter, Math.min(a, b));
    leave = Math.min(leave, Math.max(a, b));
  }
  if (leave - enter > 0.001) return true;

  // Panels: where the line crosses the plane they lie in
  const t = -point[1] / (camera[1] - point[1]);
  if (t <= 0.001 || t >= 1) return false;
  const [x, , z] = mix(point, camera, t);
  return Math.abs(x) > 0.92 && Math.abs(x) < 2.45 && Math.abs(z) < 0.48;
}

export function drawSpacecraft(attitude: Attitude) {
  const turn = (point: Vec3) => rotate(point, attitude);
  const line = (a: Vec3, b: Vec3): Line => [project(turn(a)), project(turn(b))];
  const outline = (points: Vec3[]) => points.map((p, i) => line(p, points[(i + 1) % points.length]));
  const face = (corners: Vec3[], edges = outline(corners), lines: Line[] = []): Face => {
    const turned = corners.map(turn);
    return {
      points: turned.map(project),
      depth: turned.reduce((sum, [, y]) => sum + y, 0) / turned.length,
      light: 0.06 + 0.8 * brightness(turned),
      edges,
      lines,
    };
  };

  const faces: Face[] = [
    ...BODY_FACES.map((corners) => face(corners.map((i) => BODY[i]))),
    ...PANELS.map(([a, b, c, d]) =>
      face([a, b, c, d], undefined, [
        ...[0.2, 0.4, 0.6, 0.8].map((t) => line(mix(a, b, t), mix(d, c, t))),
        line(mix(a, d, 0.5), mix(b, c, 0.5)),
      ]),
    ),
    ...([-1, 1] as const).map((side) => face([[side * 0.62, 0, 0], [side * 0.92, 0, 0.2], [side * 0.92, 0, -0.2]])),
    // Cones: one triangle per segment, from the rim to the tip. Only the rim gets an outline
    ...[{ rim: DISH, tip: [0, 0, 0.8] as Vec3 }, { rim: NOZZLE, tip: [0, 0, -0.7] as Vec3 }].flatMap(({ rim, tip }) =>
      rim.map((p, i) => {
        const next = rim[(i + 1) % rim.length];
        return face([p, next, tip], [line(p, next)]);
      }),
    ),
  ].sort((a, b) => a.depth - b.depth); // furthest first, so near faces cover them

  // The camera, seen from the spacecraft
  const camera = ([[1, 0, 0], [0, 1, 0], [0, 0, 1]] as Vec3[]).map((axis) => CAMERA * turn(axis)[1]) as Vec3;
  const points = [...BODY, ...PANELS.flat()];
  const all = points.map((p) => project(turn(p)));
  const tracked = all.filter((_, index) => !isHidden(points[index], camera));
  const xs = all.map(({ x }) => x);
  const ys = all.map(({ y }) => y);

  return {
    faces,
    tracked,
    bounds: { left: Math.min(...xs) - 14, right: Math.max(...xs) + 14, top: Math.min(...ys) - 14, bottom: Math.max(...ys) + 14 },
  };
}
