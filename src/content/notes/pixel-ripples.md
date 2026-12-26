The first background I made for this site was a grid of 10 px cells. Drops landed on it and expanded as square rings, getting dimmer as they grew. The first version redrew the whole grid every frame. On a large screen that is about 20,000 cells, and most of them are empty.

## Only draw what is lit

The rings cover around 4,000 cells at a time. So the canvas keeps a list of the cells lit in this frame, and drawing loops over that list instead of the grid:

```ts
for (let k = 0; k < litCount; k++) {
  const col = litCol[k];
  const row = litRow[k];
  ctx.globalAlpha = brightness[row * cols + col];
  ctx.fillRect(col * CELL, row * CELL, squareSize, squareSize);
}
```

A cell joins the list the first time a ring touches it. If two rings overlap, the brighter one wins.

## Clearing has the same problem

Brightness lives in one big array, and it has to go back to zero every frame. Resetting all of it would bring back the full-grid loop. Instead I keep last frame's list and reset only those cells. After drawing, the two lists swap places, so nothing new is allocated while the animation runs.

## Keep the text readable

Rings should never run behind the headline. When the canvas is measured, every cell gets a visibility value: 0 behind the text, rising smoothly to 1 around it. A ring's brightness is multiplied by that value as it is written, so the draw loop doesn't need to know about the text at all.

## Know when to stop

- An `IntersectionObserver` cancels the loop when the hero is offscreen.
- With `prefers-reduced-motion`, it draws a single still frame.
- Pixel density is capped at 2, because sharper squares are still squares.
