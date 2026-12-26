import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { cacheLife } from "next/cache";

export type Note = {
  slug: string;
  title: string;
  excerpt: string;
  tag: string;
  date: string;
  minutes: number;
};

// notes preview
export const notes: Note[] = [
  {
    slug: "use-client",
    title: 'What "use client" really does to your bundle',
    excerpt:
      "It isn't a switch for running code in the browser. It is a boundary, and data on the wrong side of it stops being data.",
    tag: "nextjs",
    date: "2026-12-24",
    minutes: 2,
  },
  {
    slug: "pixel-ripples",
    title: "Pixel ripples at 60 fps with a dirty-cell list",
    excerpt:
      "How the first background of this site drew about 4,000 cells per frame instead of 20,000, and left room for the text.",
    tag: "canvas",
    date: "2026-12-24",
    minutes: 2,
  },
  {
    slug: "themes-tailwind-v4",
    title: "Six themes and seven accents with Tailwind v4 tokens",
    excerpt:
      "One class on the html element, one mapping in CSS, and not a single dark: variant in the components.",
    tag: "tailwind",
    date: "2026-12-24",
    minutes: 2,
  },
];

export const getNote = (slug: string) =>
  notes.find((note) => note.slug === slug);

export async function getNoteBody(slug: string) {
  "use cache";
  cacheLife("max");
  return readFile(
    join(process.cwd(), "src/content/notes", `${slug}.md`),
    "utf-8",
  );
}

export const formatDate = (date: string) =>
  new Date(date).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
