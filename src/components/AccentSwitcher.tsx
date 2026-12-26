"use client";

import clsx from "clsx";
import { resetAccent, setAccent, useAccent } from "@/lib/theme";
import { AccentColors, accentName } from "@/lib/themes";

export default function AccentSwitcher() {
  const accent = useAccent();
  return (
    <fieldset>
      <legend className="mb-3 font-display text-lg leading-none">Accent</legend>
      <div className="flex gap-1.5">
        <button
          type="button"
          aria-pressed={accent === null}
          onClick={resetAccent}
          className={clsx(
            "h-10 cursor-pointer px-3",
            accent === null
              ? "bg-accent/15 text-fg-base"
              : "text-fg-muted hover:bg-surface-hovered hover:text-fg-base",
          )}
        >
          Auto
        </button>
        {AccentColors.map((color) => (
          <button
            key={color}
            type="button"
            aria-label={accentName(color)}
            title={accentName(color)}
            aria-pressed={accent === color}
            onClick={() => setAccent(color)}
            className="grid h-10 min-w-0 flex-1 cursor-pointer place-items-center"
            style={{ background: `var(${color})` }}
          >
            {accent === color && (
              <span aria-hidden className="size-2.5 bg-surface-base" />
            )}
          </button>
        ))}
      </div>
    </fieldset>
  );
}
