import { DEFAULT_THEME, THEME_IDS } from "../themes";
import { readTokens, type RGB } from "./token";

const hex = (value: RGB) =>
  `#${value
    .map((part) =>
      Math.round(part * 255)
        .toString(16)
        .padStart(2, "0"),
    )
    .join("")}`;

export type PageColors = Record<
  "accent" | "deep" | "base" | "text" | "muted" | "line" | "alarm",
  string
>;

export function readPage() {
  const root = document.documentElement;
  const theme =
    THEME_IDS.find((id) => root.classList.contains(id)) ?? DEFAULT_THEME;
  const tokens = readTokens(
    {
      accent: "--color-accent",
      deep: "--color-surface-deep",
      base: "--color-surface-base",
      text: "--color-fg-base",
      muted: "--color-fg-muted",
      line: "--color-border",
      alarm: "--color-coral-rose",
    },
    document.body,
  );

  const colors = Object.fromEntries(
    Object.entries(tokens).map(([name, value]) => [name, hex(value)]),
  ) as PageColors;
  return { theme, colors };
}

export function onPageChange(update: () => void) {
  const observer = new MutationObserver(update);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["class", "style"],
  });
  return () => observer.disconnect();
}
