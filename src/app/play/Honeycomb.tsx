"use client";

import { useEffect, useRef } from "react";

const SIZE = 14; // from the middle to a corner
const WIDTH = 640;
const HEIGHT = 384;
const ROOT = Math.sqrt(3);
const CORNERS = Array.from({ length: 6 }, (_, i) => [Math.sin((i * Math.PI) / 3), Math.cos((i * Math.PI) / 3)]);

export default function Honeycomb() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    const paint = (pointerX: number, pointerY: number) => {
      context.clearRect(0, 0, WIDTH, HEIGHT);
      context.fillStyle = "#84c766";
      context.beginPath();
      for (let row = 0; row * SIZE * 1.5 < HEIGHT + SIZE; row++) {
        for (let col = 0; col * SIZE * ROOT < WIDTH + SIZE * ROOT; col++) {
          const x = (col + (row % 2) / 2) * SIZE * ROOT;
          const y = row * SIZE * 1.5;

          // Large next to the pointer, small far away
          const distance = Math.hypot(x - pointerX, y - pointerY);
          const grow = Math.max(0.15, 0.95 - distance / 180);
          CORNERS.forEach(([cx, cy], i) => {
            const point = [x + cx * SIZE * grow, y + cy * SIZE * grow] as const;
            if (i === 0) context.moveTo(...point);
            else context.lineTo(...point);
          });
          context.closePath();
        }
      }
      context.fill();
    };

    paint(WIDTH / 2, HEIGHT / 2);
    const onMove = (event: PointerEvent) => {
      const box = canvas.getBoundingClientRect();
      paint(event.clientX - box.left, event.clientY - box.top);
    };
    window.addEventListener("pointermove", onMove);
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  return <canvas ref={ref} width={WIDTH} height={HEIGHT} />;
}