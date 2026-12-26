"use client";

import { useState, type PointerEvent } from "react";
import clsx from "clsx";
import type { Day } from "@/lib/activity";

const FILL = [
  "bg-(--heat-0)",
  "bg-(--heat-1)",
  "bg-(--heat-2)",
  "bg-(--heat-3)",
  "bg-(--heat-4)",
];

const parse = (date: string) => new Date(`${date}T00:00:00Z`);
const month = (date: string) =>
  parse(date).toLocaleDateString("en-US", { month: "short", timeZone: "UTC" });
const long = (date: string) =>
  parse(date).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });

const amount = (count: number) =>
  `${count || "No"} ${count === 1 ? "contribution" : "contributions"}`;

// one hexagon per day, one column per week
export default function ContributionGraph({ weeks }: { weeks: Day[][] }) {
  const [picked, setPicked] = useState<Day | null>(null);

  const labels = weeks.map((week, index) => {
    const name = month(week[0].date);
    return index < weeks.length - 2 &&
      (index === 0
        ? month(weeks[2][0].date) === name
        : month(weeks[index - 1][0].date) !== name)
      ? name
      : null;
  });

  const months = new Map<string, number>();
  for (const day of weeks.flat()) {
    const key = parse(day.date).toLocaleDateString("en-GB", {
      month: "long",
      year: "numeric",
      timeZone: "UTC",
    });
    months.set(key, (months.get(key) ?? 0) + day.count);
  }

  const onPointer = (event: PointerEvent) => {
    const at = (event.target as HTMLElement).dataset.at?.split(",").map(Number);
    if (at) setPicked(weeks[at[0]][at[1]]);
  };

  return (
    <div>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-x-2.5 sm:grid-cols-[auto_minmax(0,1fr)]">
        <span className="hidden sm:block" />
        <div
          aria-hidden
          className="heat-columns mb-2 h-4 text-xs text-fg-muted"
        >
          {labels.map((label, index) => (
            <span key={index} className="relative">
              {label && <span className="absolute left-0">{label}</span>}
            </span>
          ))}
        </div>
        <div
          aria-hidden
          className="hidden grid-rows-7 items-center text-xs leading-none text-fg-muted sm:grid"
        >
          {["", "Mon", "", "Wed", "", "Fri", ""].map((name, index) => (
            <span key={index}>{name}</span>
          ))}
        </div>

        <div
          aria-hidden
          onPointerOver={onPointer}
          onPointerDown={onPointer}
          onPointerLeave={() => setPicked(null)}
          className="heat-columns"
        >
          {weeks.map((week, column) => (
            <div key={week[0].date} className="heat-week">
              {week.map((day, index) => (
                <span
                  key={day.date}
                  data-at={`${column},${index}`}
                  style={
                    index === 0
                      ? { gridRowStart: parse(day.date).getUTCDay() + 1 }
                      : undefined
                  }
                  className={clsx(
                    "heat-day",
                    picked?.date === day.date ? "bg-fg-base" : FILL[day.level],
                  )}
                />
              ))}
            </div>
          ))}
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 text-smui text-fg-muted">
        <p className="min-w-0 text-fg-muted">
          {picked ? (
            <>
              <span className="text-fg-base">{amount(picked.count)}</span> on{" "}
              {long(picked.date)}
            </>
          ) : (
            "Pick a day to see a number"
          )}
        </p>
        <p aria-hidden className="flex items-center gap-1.5 text-fg-muted">
          <span className="mr-1">Less</span>
          {FILL.map((fill) => (
            <span key={fill} className={clsx("heat-day w-3", fill)} />
          ))}
          <span className="ml-1">More</span>
        </p>
      </div>

      <div className="sr-only">
        <table>
          <caption>GitHub contributions by month</caption>
          <thead>
            <tr>
              <th scope="col">Month</th>
              <th scope="col">Contributions</th>
            </tr>
          </thead>
          <tbody>
            {[...months].map(([name, count]) => (
              <tr key={name}>
                <th scope="row">{name}</th>
                <td>{count}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
