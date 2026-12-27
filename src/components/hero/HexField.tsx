"use client";

import { useEffect, useRef } from "react";
import { onPageChange } from "@/lib/scene/theme";
import {
  createComb,
  createField,
  type Colors,
  type Comb,
  type Glow,
  type Ring,
} from "./hexagons";

const FRAME = 33; //frames per seond
const QUIET = 96; // around objects text, links etc glow fades out
const HOLD = 1.1; // max ring size on click

type Point = { x: number; y: number };
type Wave = Point & { born: number; from: number; to: number; life: number };
type Press = Point & { start: number };
const between = (low: number, high: number) =>
  low + Math.random() * (high - low);
const charge = (now: number, start: number) =>
  Math.min((now - start) / 1000 / HOLD, 1);

// read colors from themes
function readColors(canvas: HTMLCanvasElement): Colors {
  const read = (name: string) => {
    canvas.style.color = `var(--field-${name})`;
    return getComputedStyle(canvas).color;
  };
  return {
    bg: read("bg"),
    dim: read("dim"),
    second: read("second"),
    lit: read("lit"),
  };
}

export default function HexField() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const hero = canvas?.parentElement;
    const context = canvas?.getContext("2d", { alpha: false });
    if (!canvas || !hero || !context) return;

    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const mouse = matchMedia("(hover: hover) and (pointer: fine)").matches;
    const draw = createField();
    let colors = readColors(canvas);
    let comb: Comb | null = null;
    let ratio = 1;
    let frame = 0;
    let last = 0;

    const pointer: Glow = { x: -1e4, y: -1e4, strength: 0 };
    let target = 0;
    let waves: Wave[] = [];
    let press: Press | null = null;

    const meassure = () => {
      const box = hero.getBoundingClientRect();
      const name = (
        hero.querySelector(".name-box") ?? hero
      ).getBoundingClientRect();
      const { width: w, height: h } = box;
      if (w < 1 || h < 1) return;
      ratio = Math.min(devicePixelRatio || 1, 2);
      const [width, height] = [Math.round(w * ratio), Math.round(h * ratio)];
      if (canvas.width !== width || canvas.height !== height)
        [canvas.width, canvas.height] = [width, height];
      comb = createComb(w, h, ratio, {
        left: name.left - box.left,
        top: name.top - box.top,
        right: name.right - box.left,
        bottom: name.bottom - box.top,
      });
    };

    const calm = (clientX: number, clientY: number) => {
      let nearest = Infinity;
      for (const element of document.querySelectorAll(
        ".site-header a, .site-header button, .name-box",
      )) {
        const box = element.getBoundingClientRect();
        if (box.width < 1) continue;
        nearest = Math.min(
          nearest,
          Math.hypot(
            Math.max(box.left - clientX, 0, clientX - box.right),
            Math.max(box.top - clientY, 0, clientY - box.bottom),
          ),
        );
      }
      return nearest >= QUIET ? 1 : (nearest / QUIET) ** 3;
    };

    const release = ({ x, y }: Point, power: number, now: number) => {
      const from = 3 + 7 * power;
      waves = [
        ...waves.slice(-3),
        {
          x,
          y,
          born: now,
          from,
          to: from + 9 + 16 * power,
          life: between(0.95, 1.1) + 0.6 * power,
        },
      ];
    };

    const render = (now: number) => {
      if (!comb) return;
      const seconds = still ? 0 : now / 1000;
      pointer.strength += (target - pointer.strength) * 0.3;

      const { size } = comb;
      waves = waves.filter(({ born, life }) => (now - born) / 1000 < life);
      const rings: Ring[] = waves.map(({ x, y, born, from, to, life }) => {
        const age = (now - born) / 1000 / life;
        return {
          x,
          y,
          radius: size * (from + (to - from) * (1 - (1 - age) ** 3)),
          power: (1 - age) ** 1.5,
        };
      });
      if (press)
        rings.push({
          x: press.x,
          y: press.y,
          radius: size * (3 + 7 * charge(now, press.start)),
          power: 0.9,
        });
      draw(context, comb, colors, seconds, pointer, rings);
    };

    const loop = (now: number) => {
      frame = requestAnimationFrame(loop);
      if (now - last < FRAME) return;
      last = now;
      render(now);
    };
    const stop = () => {
      cancelAnimationFrame(frame);
      frame = 0;
    };

    const locate = ({ clientX, clientY }: PointerEvent) => {
      const box = hero.getBoundingClientRect();
      const inside =
        clientX >= box.left &&
        clientX <= box.right &&
        clientY >= box.top &&
        clientY <= box.bottom;
      return {
        inside,
        x: (clientX - box.left) * ratio,
        y: (clientY - box.top) * ratio,
        strength: inside ? calm(clientX, clientY) : 0,
      };
    };

    const onMove = (event: PointerEvent) => {
      const { inside, x, y, strength } = locate(event);
      if (!press) target = strength;
      if (inside) [pointer.x, pointer.y] = [x, y];
    };

    const onDown = (event: PointerEvent) => {
      const { inside, x, y } = locate(event);
      if (
        !inside ||
        (event.target instanceof Element &&
          event.target.closest(
            "a, button, input, .site-header, .name-box, dialog",
          ))
      )
        return;
      target = 0;
      press = { x, y, start: performance.now() };
    };

    const onUp = (event: PointerEvent) => {
      if (!press) return;
      const now = performance.now();
      release(press, charge(now, press.start), now);
      press = null;
      if (mouse) target = locate(event).strength;
    };

    const onCancel = () => {
      press = null;
    };

    meassure();
    render(0);
    const resize = new ResizeObserver(() => {
      meassure();
      render(still ? 0 : last);
    });
    resize.observe(hero);

    const visible = new IntersectionObserver(
      ([entry]) => {
        if (still) return;
        if (!entry.isIntersecting) stop();
        else if (!frame) frame = requestAnimationFrame(loop);
      },
      { rootMargin: "64px" },
    );
    visible.observe(hero);
    const stopTheme = onPageChange(() => {
      colors = readColors(canvas);
      render(still ? 0 : last);
    });

    const events = new AbortController();
    const options = { passive: true, signal: events.signal };
    if (!still) {
      if (mouse) window.addEventListener("pointermove", onMove, options);
      window.addEventListener("pointerdown", onDown, options);
      window.addEventListener("pointerup", onUp, options);
      window.addEventListener("pointercancel", onCancel, options);
    }
    return () => {
      stop();
      events.abort();
      resize.disconnect();
      visible.disconnect();
      stopTheme();
    };
  }, []);
  return <canvas ref={ref} aria-hidden className="hex-field" />;
}
