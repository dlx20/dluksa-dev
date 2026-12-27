"use client";

import { useEffect, useRef } from "react";

const SIZE = 64;
const BAYER = [1, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(
  (n) => (n + 0.5) / 16,
);

export default function Ball() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const context = ref?.current?.getContext("2d");

    if (!context) return;

    const paint = (lightX: number) => {
      context.clearRect(0, 0, SIZE, SIZE);
      for (let y = 0; y < SIZE; y++) {
        for (let x = 0; x < SIZE; x++) {
          const dx = (x - SIZE / 2) / 28;
          const dy = (y - SIZE / 2) / 28;
          const inside = 1 - dx * dx - dy * dy;
          if (inside < 0) continue;

          const brightness = dx * lightX - dy * 0.5 + Math.sqrt(inside) * 0.6;
          const threshold = BAYER[(y % 4) * 4 + (x % 4)];
          context.fillStyle = brightness > threshold ? "#7aa2f7" : "#24283b";
          context.fillRect(x, y, 1, 1);
        }
      }
    };

    paint(-0.6);
    const onMove = (event: PointerEvent) =>
      paint((event.clientX / innerWidth) * 2 - 1);
    window.addEventListener("pointermove", onMove);
    return () => window.removeEventListener("pointermove", onMove);
  });
  return (
    <canvas
      ref={ref}
      width={SIZE}
      height={SIZE}
      className="size-96 [image-rendering:pixelated]"
    ></canvas>
  );
}
