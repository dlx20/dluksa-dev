import type { Activity } from "@/lib/activity";
import { formatDate } from "@/lib/notes";
import ContributionGraph from "./ContributionGraph";

const percent = (share: number) =>
  share < 0.01 ? "<1%" : `${Math.round(share * 100)}%`;

const days = (count: number) => `${count} ${count === 1 ? "day" : "days"}`;

export default function GithubActivity({ activity }: { activity: Activity }) {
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
      <div className="tile p-4 sm:p-8">
        <ContributionGraph weeks={weeks} />
      </div>
      <div className="tiles lg:grid-cols-[minmax(0,1.25fr)_minamx(0,1fr)]">
        <dl className="tiles grid-cols-2">
          {stats.map(({ value, text }) => (
            <div
              key={text}
              className="tile flex flex-col-reverse justify-end p-4 sm:p-6"
            >
              <dt className="mt-2 text-smui leading-relaxed text-fg-muted">
                {text}
              </dt>
              <dd className="font-display text-xl leading-tight text-accent sm:text-2xl">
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
    </div>
  );
}
