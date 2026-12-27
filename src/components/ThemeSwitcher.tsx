"use client";

import clsx from "clsx";
import { FiCheck } from "react-icons/fi";
import { useActiveTheme } from "@/lib/theme";
import { themes } from "@/lib/themes";
import AccentSwitcher from "./AccentSwitcher";
import Scene from "./Scene";

export default function ThemeSwitcher({ className }: { className?: string }) {
  const { theme, setTheme } = useActiveTheme();
  return (
    <div className={clsx("flex flex-col gap-4 text-ui", className)}>
      <fieldset>
        <legend className="mb-3 font-display text-lg leading-none">
          Time of Day
        </legend>
        <div className="flex flex-col gap-1">
          {themes.map(({ name, class: id, time }) => {
            const active = theme === id;
            return (
              <label
                key={id}
                className={clsx(
                  "flex cursor-pointer items-center gap-4 outline-offset-0 outline-accent p-2 hover:bg-surface-hovered has-focus-visible:outline-2",
                  active && "bg-accent/15",
                )}
              >
                <input
                  type="radio"
                  name="theme"
                  value={id}
                  checked={active}
                  onChange={() => setTheme(id)}
                  className="sr-only"
                />
                <span
                  className={clsx(
                    id,
                    "relative h-13 w-28 shrink-0 overflow-hidden",
                  )}
                >
                  <Scene theme={id} cell={2} />
                </span>
                <span className="min-w-0">
                  <span className={"block font-medium"}>{name}</span>
                  <span className="block text-smui text-fg-muted">{time}</span>
                </span>
                {active && (
                  <FiCheck
                    size={18}
                    aria-hidden
                    className="mr-2 ml-auto text-accent"
                  />
                )}
              </label>
            );
          })}
        </div>
      </fieldset>
      <AccentSwitcher />
    </div>
  );
}
