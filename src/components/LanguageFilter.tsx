"use client";

import { useEffect, useRef, useState } from "react";
import clsx from "clsx";
import Link from "next/link";
import { FiCheck, FiChevronDown } from "react-icons/fi";

export type FilterOption = { label: string; href: string; active: boolean };

const GAP = 12; // px between two chips, gap-3
const ARROW = 24; // px the arrow adds to a chip, icon and gap

const chip = "plate flex h-11 shrink-0 items-center px-3.5 whitespace-nowrap";
const chipColor = (active: boolean) =>
  active
    ? "bg-accent text-surface-base [--edge:var(--color-accent)]"
    : "bg-surface-elevated hover:text-accent hover:[--edge:var(--color-accent)]";

// A button that opens a list of links under it
function Dropdown({
  id,
  options,
  label,
  active,
  className,
  menuClassName,
}: {
  id: string;
  options: FilterOption[];
  label: string;
  active: boolean;
  className?: string;
  menuClassName?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);

  // close with ESC or a click somewhere else
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    };
    const onPointer = (event: PointerEvent) =>
      !ref.current?.contains(event.target as Node) && setOpen(false);

    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onPointer);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onPointer);
    };
  }, [open]);

  return (
    <div
      ref={ref}
      className={clsx("relative", className)}
      onBlur={(event) =>
        event.relatedTarget &&
        !event.currentTarget.contains(event.relatedTarget) &&
        setOpen(false)
      }
    >
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((current) => !current)}
        className={clsx(
          chip,
          chipColor(active),
          "w-full cursor-pointer justify-between gap-2",
          open && "[--edge:var(--color-accent)]",
        )}
      >
        {label}
        <FiChevronDown
          size={16}
          aria-hidden
          className={clsx("transition-transform", open && "rotate-180")}
        />
      </button>
      <ul
        id={id}
        hidden={!open}
        className={clsx(
          "plate absolute top-full z-20 mt-2 max-h-80 overflow-y-auto [scrollbar-color:var(--color-accent)_transparent] [scrollbar-width:thin] bg-surface-elevated p-2 [--edge:var(--color-accent)]",
          menuClassName,
        )}
      >
        {options.map((option) => (
          <li key={option.label}>
            <Link
              href={option.href}
              replace
              scroll={false}
              aria-current={option.active ? "true" : undefined}
              onClick={() => setOpen(false)}
              className={clsx(
                "flex h-11 items-center justify-between gap-6 px-3 whitespace-nowrap",
                option.active
                  ? "bg-accent/15 text-fg-base"
                  : "text-fg-muted hover:bg-surface-hovered hover:text-accent",
              )}
            >
              {option.label}
              {option.active && (
                <FiCheck size={18} aria-hidden className="text-accent" />
              )}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

// Phones: one dropdown. Larger screens: chips, and the ones without room under "More"
export default function LanguageFilter({
  options,
}: {
  options: FilterOption[];
}) {
  const row = useRef<HTMLDivElement>(null);
  const ruler = useRef<HTMLDivElement>(null);
  const [fitting, setFitting] = useState<number | null>(null);

  useEffect(() => {
    if (!row.current || !ruler.current) return;
    const [box, sizes] = [row.current, ruler.current];

    const measure = () => {
      const room = box.clientWidth;
      if (!room) return; // hidden on phones
      const widths = [...sizes.children].map(
        (element) => element.getBoundingClientRect().width,
      );
      const more = widths.pop()!; // the last one is the word "More"
      const picked = options.findIndex(({ active }) => active);
      const total = (count: number) =>
        widths.slice(0, count).reduce((sum, width) => sum + width + GAP, 0);

      let count = widths.length;
      if (total(count) - GAP > room) {
        // a hidden choice shows its own name on the button
        const button = (from: number) =>
          (picked >= from ? widths[picked] : more) + ARROW;
        do count--;
        while (count > 0 && total(count) + button(count) > room);
      }
      setFitting(count);
    };

    const observer = new ResizeObserver(measure);
    observer.observe(box);
    observer.observe(sizes); // the font can load later
    return () => observer.disconnect();
  }, [options]);

  const shown = options.slice(0, fitting ?? options.length);
  const rest = options.slice(shown.length);
  const current = options.find(({ active }) => active);
  const hiddenChoice = rest.find(({ active }) => active);

  return (
    <div
      role="group"
      aria-label="Filter by language"
      className="relative min-w-0 flex-1"
    >
      <Dropdown
        id="language-menu"
        options={options}
        label={
          current && current !== options[0] ? current.label : "All languages"
        }
        active={!!current && current !== options[0]}
        className="sm:hidden"
        menuClassName="inset-x-0"
      />

      <div
        ref={row}
        className={clsx(
          "hidden gap-3 sm:flex",
          fitting === null && "overflow-hidden",
        )}
      >
        {shown.map(({ label, href, active }) => (
          <Link
            key={label}
            href={href}
            replace
            scroll={false}
            aria-current={active ? "true" : undefined}
            className={clsx(chip, chipColor(active))}
          >
            {label}
          </Link>
        ))}
        {rest.length > 0 && (
          <Dropdown
            id="more-languages"
            options={rest}
            label={hiddenChoice?.label ?? "More"}
            active={!!hiddenChoice}
            menuClassName="right-0 min-w-full"
          />
        )}
      </div>

      {/* every chip once more, invisible, to know how wide they are */}
      <div aria-hidden className="absolute h-0 w-0 overflow-hidden">
        <div ref={ruler} className="invisible flex w-max gap-3">
          {[...options.map(({ label }) => label), "More"].map((label) => (
            <span key={label} className={chip}>
              {label}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
