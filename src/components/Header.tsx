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

// 32px to look at, 44px to tap
const iconButton =
  "relative grid size-8 cursor-pointer place-items-center text-fg-muted before:absolute before:-inset-1.5 hover:text-accent";

export default function Header() {
  // states nd hooks
  const pathname = usePathname();
  const header = useRef<HTMLElement>(null);
  const [open, setOpen] = useState(false);
  useGround(header, pathname)
  const toggle = () => setOpen((current) => !current);

  //   closee panel then clicking outside of it or press ESC
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) =>
      event.key === "Escape" && setOpen(false);
    const onPointer = (event: PointerEvent) =>
      !header.current?.contains(event.target as Node) && setOpen(false);

    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onPointer);

    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onPointer);
    };
  }, [open]);

  //   generate navigation links
  const links = navLinks.map(({ title, url }) => {
    const active = isActivePath(pathname, url);

    return (
      <Link
        key={url}
        href={url}
        onClick={() => setOpen(false)}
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
      data-open={open ? "": undefined}
      className="site-header sticky top-0 z-50"
    >
      {/* the bar is full width, its content lines up with the page */}
      <div className="wrap relative flex h-(--header-h) items-center gap-3">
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
            aria-expanded={open}
            onClick={toggle}
            className={clsx(iconButton, "max-md:hidden")}
          >
            <IoMdColorPalette aria-hidden size={20} />
          </button>

          {/* mobile nav button */}
          <button
            type="button"
            aria-label="Menu"
            aria-expanded={open}
            onClick={toggle}
            className={clsx(iconButton, "md:hidden")}
          >
            {open ? (
              <FiX aria-hidden size={20} />
            ) : (
              <FiMenu aria-hidden size={20} />
            )}
          </button>

          <Link
            href="/contact"
            onClick={() => setOpen(false)}
            aria-current={isActivePath(pathname, "/contact") ? "page" : undefined}
            className="btn-solid hidden h-8 px-4 text-ui md:inline-flex"
          >
            Contact me
          </Link>
        </div>

        {/* phones: a drawer with links and themes, desktop: only themes */}
        <SlidingPanel
          open={open}
          id="menu-panel"
          label="Menu"
          className="max-md:left-auto max-md:h-svh max-md:w-80 max-md:max-w-[85vw] md:top-(--header-h) md:right-6 md:left-auto md:w-96 md:pt-0"
        >
          <div className="max-h-[calc(100svh-var(--header-h))] overflow-y-auto overscroll-contain md:max-h-[calc(100svh-var(--header-h)-1.5rem)]">
            <nav
              aria-label="Mobile"
              className="flex flex-col border-b border-fg-muted/20 p-2 md:hidden"
            >
              {links}
            </nav>
            <ThemeSwitcher className="p-4" />
          </div>
        </SlidingPanel>
      </div>
    </header>
  );
}
