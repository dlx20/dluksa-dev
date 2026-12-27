"use client";

import { useLayoutEffect, type RefObject } from "react";


export type Over = "hero" | "leaving" | "edge" | "page";

const color = (ground: Element) =>
  `var(--color-surface-${(ground as HTMLElement).dataset.ground})`;
const film = (ground: Element | null) =>
  ground
    ? `color-mix(in srgb, ${color(ground)} 90%, transparent)`
    : "transparent";

export function useGround(
  ref: RefObject<HTMLElement | null>,
  pathname: string,
) {
  useLayoutEffect(() => {
    const header = ref.current;
    if (!header || pathname !== "/") return;
    const phone = matchMedia("(max-width: 47.99rem)");

    const update = () => {
      const hero = document
        .querySelector("[data-hero]")
        ?.getBoundingClientRect();
      if (!hero) return;
      const height = header.offsetHeight;
      const grounds = [...document.querySelectorAll("[data-ground]")];
      const at = (y: number) =>
        grounds.find((ground) => {
          const { top, bottom } = ground.getBoundingClientRect();
          return y >= top && y < bottom;
        }) ?? null;
      const [above, below] = [at(0), at(height)];
      const split = above !== below;

      let over: Over = "page";
      if (hero.bottom > height) over = "hero";
      else if (split && !phone.matches)
        over = hero.bottom > 0 ? "leaving" : "edge";
      header.dataset.over = over;
      const ground = above ?? below;
      if (ground) header.style.setProperty("--ground", color(ground));
      else header.style.removeProperty("--ground"); 


      const line = below ? Math.round(below.getBoundingClientRect().top) : 0;
      header.style.backgroundImage =
        over === "page" && split && phone.matches
          ? `linear-gradient(${film(above)} ${line}px, ${film(below)} ${line}px)`
          : "";
      header.toggleAttribute("data-split", header.style.backgroundImage !== "");
    };
    update();
    const resize = new ResizeObserver(update);
    resize.observe(document.body);
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      resize.disconnect();
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      header.style.removeProperty("--ground");
      header.style.backgroundImage = "";
      header.removeAttribute("data-split");
    };
  }, [ref, pathname]);
}
