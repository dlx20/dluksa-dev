import type { Activity } from "@/lib/activity";
import { formatDate } from "@/lib/notes";
import type { Today } from "@/lib/today";
import ContributionGraph from "./ContributionGraph";
import TodayActivity from "./TodayActivity";

const percent = (share: number) =>
  share < 0.01 ? "<1%" : `${Math.round(share * 100)}%`;

const days = (count: number) => `${count} ${count === 1 ? "day" : "days"}`;

type Props = { activity: Activity; today: Today | null };

export default function GithubActivity({ activity, today }: Props) {
  const { total, activeDays, longestStreak, busiest, weeks, languages } =
    activity;
  const stats = [
    {
      value: total.toLocaleString("en-GB"),
      text: "contributions in the past year",
    },
    { value: days(activeDays), text: "with at least one contribution" },
    { value: days(longestStreak), text: "longest streak without a break" },
    {
      value: `${busiest.count} in a day`,
      text: `most in one day, on ${formatDate(busiest.date)}`,
    },
  ];

  return (
    <div className="tiles">
      <div className="tiles lg:grid-cols-[minmax(0,1fr)_22rem]">
        {/* first on small screens, on the right on large ones */}
        <div className="lg:order-last">
          <TodayActivity today={today} />
        </div>
        {/* too small to read on a phone */}
        <div className="tile hidden flex-col justify-center p-4 sm:flex sm:p-6">
          <ContributionGraph weeks={weeks} />
        </div>
      </div>
      <dl className="tile grid grid-cols-2 gap-x-4 gap-y-5 p-4 sm:grid-cols-4 sm:p-6">
        {stats.map(({ value, text }) => (
          <div key={text} className="flex flex-col-reverse justify-end">
            <dt className="mt-1 text-xs leading-relaxed text-fg-muted">
              {text}
            </dt>
            <dd className="font-display text-xl leading-tight text-accent">
              {value}
            </dd>
          </div>
        ))}
      </dl>
      <div className="tile p-5 sm:p-6">
        <h3 className="font-display text-lg leading-tight">
          Languages in my public code
        </h3>
        <ul className="mt-5 flex flex-col gap-3.5 text-ui">
          {languages.map(({ name, share }) => (
            <li
              key={name}
              className="grid grid-cols-[6.5rem_minmax(0,1fr)_2.5rem] items-center gap-3"
            >
              <span className="truncate">{name}</span>
              <span aria-hidden className="pixel-meter">
                <span style={{ width: `${Math.max(share * 100, 2)}%` }} />
              </span>
              <span className="text-right text-fg-muted tabular-nums">
                {percent(share)}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
