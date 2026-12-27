"use client";

import { useEffect, useRef } from "react";
import { paintScene } from "@/lib/scene/paint";
import { palettes } from "@/lib/scene/palettes";
import { fillWithPixels } from "@/lib/scene/pixels";
import type { ThemeId } from "@/lib/themes";

type Props = {
  cell?: number;
  theme?: ThemeId;
  outline?: boolean;
  people?: boolean;
};

export default function Scene({ cell = 3, theme, outline, people }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!ref.current) return;

    return fillWithPixels(
      ref.current,
      cell,
      ({ context, cols, rows, colors, theme: current }) => {
        const image = context.createImageData(cols, rows);
        paintScene(cols, rows, palettes[theme ?? current], {
          ground: outline ? rows : rows - Math.min(6, Math.round(rows * 0.08)),
          floor: colors.deep,
          people,
          outline,
          disc: { x: 0.5, y: 0.45, r: 0.34 },
        }).frame(new Uint32Array(image.data.buffer), 0);
        context.putImageData(image, 0, 0);
      },
    );
  }, [cell, theme, outline, people]);

  return <canvas ref={ref} aria-hidden className="pixel-canvas" />;
}
