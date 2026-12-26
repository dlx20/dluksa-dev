My root layout needed one small thing: the list of theme names. It lived in the same file as my theme hooks, and that file started with `"use client"`. The import type-checked, but on the server the value was not an array.

## What the directive does

`"use client"` does not mean "run this in the browser". It marks a boundary between two module graphs. When a Server Component imports from a file with that directive, it doesn't get the real exports. It gets **client references**: placeholders that tell React which file to load in the browser.

That is what you want for a component. It is not what you want for data:

```tsx
// lib/theme.ts
"use client";
export const THEME_IDS = ["void", "cream"];

// app/layout.tsx (Server Component)
import { THEME_IDS } from "@/lib/theme"; // a reference, not the array
```

## The fix: split by what the code needs

I moved everything that is just data into a file with no directive:

- `lib/themes.ts` holds theme names, accents and type guards. Both sides can import it.
- `lib/theme.ts` holds the hooks that touch `localStorage`. Client only.

## The part that affects your bundle

Everything a client file imports goes to the browser too. My project grid used to be a client component, so the full README of every repo was sent to visitors as props, just to show a two-line summary.

Making the grid a Server Component fixed that. The READMEs and `react-markdown` now stay on the server, and the browser only gets HTML.

## My rule now

Add `"use client"` when a component needs state, effects, event handlers or a browser API. Put it as far down the tree as possible, and keep shared data out of those files.
