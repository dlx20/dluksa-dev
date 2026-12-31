import { FiArrowUpRight, FiGithub } from "react-icons/fi";
import { SocialLinks } from "@/lib/constants";
import { formatDate } from "@/lib/notes";
import type { Today } from "@/lib/today";
import TimeAgo from "./TimeAgo";

const GITHUB = SocialLinks.find(({ title }) => title === "GitHub")!.url;

// 1,234 but 12K, so three numbers fit next to each other on a phone
const short = (count: number) =>
  count < 10_000
    ? count.toLocaleString("en-GB")
    : count.toLocaleString("en-US", {
        notation: "compact",
        maximumFractionDigits: 0,
      });

// Today in numbers, next to the year graph
export default function TodayActivity({ today }: { today: Today | null }) {
  const latest = today?.latest;
  const stats = today && [
    {
      value: short(today.commits),
      text: today.commits === 1 ? "commit" : "commits",
      color: "text-accent",
    },
    {
      value: `+${short(today.additions)}`,
      text: "lines added",
      color: "text-success",
    },
    {
      value: `-${short(today.deletions)}`,
      text: "lines deleted",
      color: "text-danger",
    },
  ];

  return (
    <div className="tile tile-static flex h-full flex-col divide-y divide-fg-muted/20">
      {today && stats && (
        <div className="flex flex-1 flex-col justify-between gap-3 p-4">
          <h3 className="flex items-baseline justify-between font-display text-lg leading-tight">
            Today
            <time
              dateTime={today.date}
              className="font-mono text-smui font-normal text-fg-muted"
            >
              {formatDate(today.date)}
            </time>
          </h3>
          <dl className="grid grid-cols-3 gap-3">
            {stats.map(({ value, text, color }) => (
              <div key={text} className="flex flex-col-reverse justify-end">
                <dt className="mt-0.5 text-xs leading-normal text-fg-muted">
                  {text}
                </dt>
                <dd className={`font-display text-xl leading-tight ${color}`}>
                  {value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      )}

      {latest && (
        <a
          href={latest.url}
          target="_blank"
          rel="noopener noreferrer"
          className="group flex flex-col gap-1 px-4 py-3 transition-colors hover:bg-surface-elevated"
        >
          <span className="sr-only">Last commit: </span>
          <span className="flex items-center gap-2 text-ui">
            <span className="text-accent">{latest.sha}</span>
            <span className="min-w-0 flex-1 truncate">{latest.message}</span>
            <FiArrowUpRight
              aria-hidden
              className="shrink-0 text-fg-muted group-hover:text-accent"
            />
          </span>
          <span className="flex justify-between gap-3 text-smui text-fg-muted">
            <span className="truncate">Last commit in {latest.repo}</span>
            <TimeAgo commitTime={latest.date} className="shrink-0" />
          </span>
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      )}

      <a
        href={GITHUB}
        target="_blank"
        rel="noopener noreferrer"
        className="group flex min-h-11 items-center gap-2.5 px-4 text-ui transition-colors hover:bg-surface-elevated"
      >
        <FiGithub size={16} aria-hidden className="shrink-0 text-accent" />
        <span className="truncate">
          {GITHUB.replace(/^https?:\/\/(www\.)?|\/$/g, "")}
        </span>
        <span className="sr-only"> (opens in a new tab)</span>
        <FiArrowUpRight
          aria-hidden
          className="ml-auto shrink-0 text-fg-muted group-hover:text-accent"
        />
      </a>
    </div>
  );
}
