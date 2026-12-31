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

// 32px to look at, 44px to tap
const iconButton =
  "relative grid size-8 cursor-pointer place-items-center text-fg-muted before:absolute before:-inset-1.5 hover:text-accent";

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
  const links = navLinks.map(({ title, url }) => {
    const active = isActivePath(pathname, url);

    return (
      <Link
        key={url}
        href={url}
        onClick={() => setOpenPanel(null)}
        aria-current={active ? "page" : undefined}
        className={clsx(
          "flex h-11 items-center px-2 text-ui whitespace-nowrap md:h-8 lg:px-3",
          active
            ? "bg-accent/15 text-fg-base"
            : "text-fg-muted hover:text-accent",
        )}
      >
        {title}
      </Link>
    );
  });

  return (
    <header
      ref={header}
      data-over={pathname === "/" ? "hero": "page"}
      data-open={openPanel ? "": undefined}
      className="site-header sticky top-0 z-50"
    >
      {/* the bar is full width, its content lines up with the page */}
      <div className="wrap relative flex h-(--header-h) items-center gap-3 max-sm:px-[clamp(0.5rem,4.5vw,1.125rem)]">
        <Link
          href="/"
          aria-label="Home"
          className="relative before:absolute before:-inset-2.5"
        >
          <Logo className="size-5.5" />
        </Link>
        <nav aria-label="Main" className="hidden items-center md:flex">
          {/* contact has its own button on the right */}
          {links.filter(({ key }) => key !== "/contact")}
        </nav>

        <div className="ml-auto flex items-center gap-3">
          {/* theme setting button */}
          <button
            type="button"
            aria-label="Theme settings"
            aria-expanded={openPanel === "settings"}
            onClick={() => toggle("settings")}
            className={iconButton}
          >
            <IoMdColorPalette aria-hidden size={20} />
          </button>

          {/* mobile nav button */}
          <button
            type="button"
            aria-label="Menu"
            aria-expanded={openPanel === "nav"}
            onClick={() => toggle("nav")}
            className={clsx(iconButton, "md:hidden")}
          >
            {openPanel === "nav" ? (
              <FiX aria-hidden size={20} />
            ) : (
              <FiMenu aria-hidden size={20} />
            )}
          </button>

          <Link
            href="/contact"
            onClick={() => setOpenPanel(null)}
            aria-current={isActivePath(pathname, "/contact") ? "page" : undefined}
            className="btn-solid hidden h-8 px-4 text-ui md:inline-flex"
          >
            Contact me
          </Link>
        </div>

        <SlidingPanel
          open={openPanel === "settings"}
          id="settings-panel"
          label="Themes"
          className="md:top-(--header-h) md:right-6 md:left-auto md:w-96 md:pt-0"
        >
          <ThemeSwitcher className="max-h-[calc(100svh-var(--header-h)-1.5rem)] overflow-y-auto overscroll-contain px-[clamp(0.5rem,4.5vw,1.125rem)] py-4 sm:px-6 md:px-4" />
        </SlidingPanel>
        <SlidingPanel
          open={openPanel === "nav"}
          id="mobile-nav"
          label="Menu"
          className="md:hidden"
        >
          <nav aria-label="Mobile" className="wrap flex flex-col py-2 max-sm:px-[clamp(0.5rem,4.5vw,1.125rem)]">
            {links}
          </nav>
        </SlidingPanel>
      </div>
    </header>
  );
}
