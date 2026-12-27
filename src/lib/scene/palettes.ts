import type { ThemeId } from "@/lib/themes";

// The same city at different times of day, one for each theme.
export type ScenePalette = {
  sky: [string, string, string, string, string, string]; // top to horizon
  disc: [string, string]; // moon or sun: body, lower half
  cloud: [string, string, string]; // shadow, middle, lit top
  far: string; // skyline
  mid: string; // houses and the viaduct
  window: string;
  windowOff: string;
  ink: string; // silhouettes in front
  rim: string; // light on their edges
  star: string | null;
  drift: string | null; // petals or rain
  rain?: boolean;
  tower: [string, string]; // Tokyo Tower: steel, lamps
  neon: [string, string, string]; // signs
  logo: string; // front of the logo. Its sides take the accent
};

export const palettes: Record<ThemeId, ScenePalette> = {
  "tokyo-night": {
    sky: ["#12131b", "#16161e", "#1a1b2a", "#22253d", "#2f3052", "#4a4275"],
    disc: ["#a285dd", "#5d5594"],
    cloud: ["#262a48", "#3a4070", "#6570a8"],
    far: "#262b49", mid: "#171926", window: "#e0af68", windowOff: "#363d60",
    ink: "#0b0c12", rim: "#7aa2f7", star: "#a9b1d6", drift: "#f7a8c4", logo: "#eef1ff",
    tower: ["#f7768e", "#ffc777"], neon: ["#7dcfff", "#f7768e", "#9ece6a"],
  },
  void: {
    sky: ["#0c0f0d", "#0f1612", "#14211a", "#1b3024", "#264430", "#385f40"],
    disc: ["#7fa870", "#456f4c"],
    cloud: ["#1a2c22", "#2a4534", "#4a7051"],
    far: "#1c3428", mid: "#111f18", window: "#c3e88d", windowOff: "#23402f",
    ink: "#070a08", rim: "#86b56f", star: "#9dbb8f", drift: null, logo: "#f1f7e6",
    tower: ["#86b56f", "#e3f0d0"], neon: ["#c3e88d", "#86b56f", "#9ccf8a"],
  },
  palenight: {
    sky: ["#23263d", "#2d2e4c", "#3e3862", "#594878", "#7f5889", "#b3708f"],
    disc: ["#f2a89c", "#bf7390"],
    cloud: ["#4b4272", "#7a5b8d", "#cf92a4"],
    far: "#41396a", mid: "#292a4d", window: "#ffcb8b", windowOff: "#4a4377",
    ink: "#14162a", rim: "#e59a9c", star: "#d9d4f5", drift: null, logo: "#fff3e4",
    tower: ["#f07178", "#ffcb8b"], neon: ["#89ddff", "#f07178", "#ffcb8b"],
  },
  cyberpunk: {
    sky: ["#0b0614", "#160925", "#290d41", "#481160", "#7a1879", "#bd2788"],
    disc: ["#ff5c9e", "#a8248c"],
    cloud: ["#2b1048", "#551a6d", "#9a2a85"],
    far: "#371056", mid: "#190830", window: "#00e5ff", windowOff: "#421463",
    ink: "#07030d", rim: "#ff2bd6", star: "#8ef6ff", drift: "#4d8bff", logo: "#f0fdff",
    rain: true,
    tower: ["#ff2bd6", "#ffe57a"], neon: ["#00e5ff", "#ff2bd6", "#ffe57a"],
  },
  eva: {
    sky: ["#100a1b", "#170f25", "#1f1530", "#35224f", "#553474", "#8a4a5e"],
    disc: ["#f28c28", "#b3532f"],
    cloud: ["#2c1e42", "#4a3270", "#7d5aa8"],
    far: "#3a2858", mid: "#1a1129", window: "#97dc7a", windowOff: "#4a3270",
    ink: "#0b0713", rim: "#84c766", star: "#c7a0ee", drift: null, logo: "#fff8da",
    tower: ["#d9534a", "#f0c24e"], neon: ["#97dc7a", "#f28c28", "#a77bd6"],
  },
  ashlight: {
    sky: ["#a9cdea", "#bad7ee", "#cbe1f1", "#dbeaf4", "#e8f1f6", "#f3f7f9"],
    disc: ["#ffffff", "#fff6dc"],
    cloud: ["#d3e4f0", "#ecf4f9", "#ffffff"],
    far: "#a9c6dd", mid: "#7ba4c6", window: "#fff3c4", windowOff: "#93b6d2",
    ink: "#1c3550", rim: "#4a86b8", star: null, drift: "#f2a7bd", logo: "#1c3550",
    tower: ["#d9665b", "#fff3c4"], neon: ["#d9665b", "#fff3c4", "#bfe3ff"],
  },
  cream: {
    sky: ["#f5e0b6", "#f6d8a6", "#f5cb93", "#f0b980", "#e8a571", "#df9266"],
    disc: ["#fff6dc", "#ffe3a6"],
    cloud: ["#ecb988", "#f8d6a8", "#fff3d8"],
    far: "#d2936a", mid: "#ac6a46", window: "#ffeab0", windowOff: "#bf7d57",
    ink: "#4a2314", rim: "#a5502b", star: null, drift: "#c8553d", logo: "#4a2314",
    tower: ["#c2452d", "#ffeab0"], neon: ["#ffeab0", "#f3b27a", "#fff3d8"],
  },
};
