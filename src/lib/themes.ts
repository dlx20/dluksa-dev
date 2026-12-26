export type Scheme = "light" | "dark";

// Themes
export const themes = [
  { name: "Unit Eva 001", class: "eva", scheme: "dark", time: "Red alert" },
  {
    name: "Tokyo Night",
    class: "tokyo-night",
    scheme: "dark",
    time: "Late night",
  },
  { name: "Void", class: "void", scheme: "dark", time: "Midnight" },
  { name: "Palenight", class: "palenight", scheme: "dark", time: "Dusk" },
  { name: "Cyberpunk", class: "cyberpunk", scheme: "dark", time: "Neon rain" },
  { name: "Ashlight", class: "ashlight", scheme: "light", time: "Morning" },
  { name: "Cream", class: "cream", scheme: "light", time: "Sunset" },
] as const satisfies readonly {
  name: string;
  class: string;
  scheme: Scheme;
  time: string;
}[];

export type ThemeId = (typeof themes)[number]["class"];
export const THEME_IDS: ThemeId[] = themes.map((t) => t.class);
export const DEFAULT_THEME: ThemeId = "eva";

// Next theme on clicking T
export const nextTheme = (id?: string): ThemeId =>
  themes[(themes.findIndex((theme) => theme.class === id) + 1) % themes.length]
    .class;

// Accent colors
export const AccentColors = [
  "--color-coral-rose",
  "--color-sage-green",
  "--color-amber-glow",
  "--color-glacier-blue",
  "--color-orchid-purple",
  "--color-sky-blue",
  "--color-steel-grey",
] as const;

export type Accent = (typeof AccentColors)[number];

export const isAccent = (value: unknown): value is Accent =>
  typeof value === "string" &&
  (AccentColors as readonly string[]).includes(value);

export const accentName = (color: Accent) =>
  color.replace("--color-", "").replaceAll("-", " ");
