"use client";

import clsx from "clsx";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { FiMenu, FiX } from "react-icons/fi";
import { IoMdColorPalette } from "react-icons/io";
import { navLinks } from "@/lib/constants";
import { isActivePath } from "@/lib/nav";
import Logo from "./Logo";
import SlidingPanel from "./SlidingPanel";
import ThemeSwitcher from "./ThemeSwitcher";
import { useGround } from "@/lib/ground";

type Panel = "nav" | "settings" | null;

export default function Header() {
  // states nd hooks
  const pathname = usePathname();
  const header = useRef<HTMLElement>(null);
  const [openPanel, setOpenPanel] = useState<Panel>(null);
  useGround(header, pathname)
  const toggle = (panel: Panel) =>
    setOpenPanel((current) => (current === panel ? null : panel));

  //   closee panel then clicking outside of it or press ESC
  useEffect(() => {
    if (!openPanel) return;
    const onKey = (event: KeyboardEvent) =>
      event.key === "Escape" && setOpenPanel(null);
    const onPointer = (event: PointerEvent) =>
      !header.current?.contains(event.target as Node) && setOpenPanel(null);

    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onPointer);

    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onPointer);
    };
  }, [openPanel]);

  //   generate navigation links
  const links = navLinks.map(({ id, title, url }) => {
    const active = isActivePath(pathname, url);

    return (
      <Link
        key={url}
        href={url}
        onClick={() => setOpenPanel(null)}
        aria-current={active ? "page" : undefined}
        className={clsx(
          "flex h-11 items-center gap-1.5 px-2.5 text-smui md:h-7",
          active
            ? "bg-accent/15 text-fg-base"
            : "text-fg-muted hover:text-accent",
        )}
      >
        <b aria-hidden>{id}</b>
        {title}
      </Link>
    );
  });

  return (
    <header
      ref={header}
      data-over={pathname === "/" ? "hero": "page"}
      data-open={openPanel ? "": undefined}
      className="site-header sticky top-0 z-50 flex h-(--header-h) items-center gap-2 px-2"
    >
      <Link
        href={`/`}
        aria-label="Home"
        className="grid size-11 place-items-center md:size-8"
      >
        <Logo className="size-[20px]" />
      </Link>
      <nav aria-label="Main" className="hidden md:flex">
        {links}
      </nav>
      {/* theme setting button */}
      <button
        type="button"
        aria-label="Theme settings"
        aria-expanded={openPanel === "settings"}
        onClick={() => toggle("settings")}
        className="ml-auto grid size-11 cursor-pointer place-items-center text-fg-muted hover:text-accent"
      >
        <IoMdColorPalette aria-hidden size={18} />
      </button>

      {/* mobile nav button */}
      <button
        type="button"
        aria-label="Menu"
        aria-expanded={openPanel === "nav"}
        onClick={() => toggle("nav")}
        className="grid size-11 cursor-pointer place-items-center text-fg-muted md:hidden"
      >
        {openPanel === "nav" ? (
          <FiX aria-hidden size={20} />
        ) : (
          <FiMenu aria-hidden size={20} />
        )}
      </button>

      <SlidingPanel
        open={openPanel === "settings"}
        id="settings-panel"
        label="Themes"
        className="md:left-auto md:w-96"
      >
        <ThemeSwitcher className="max-h-[calc(100svh-var(--header-h)-1.5rem)] overflow-y-auto p-4" />
      </SlidingPanel>
      <SlidingPanel
        open={openPanel === "nav"}
        id="mobile-nav"
        label="Menu"
        className="md:hidden"
      >
        <nav aria-label="Mobile" className="flex flex-col p-2">
          {links}
        </nav>
      </SlidingPanel>
    </header>
  );
}
