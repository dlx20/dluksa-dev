"use client";

import { useSyncExternalStore } from "react";

type Props = {
  commitTime: string;
  className?: string;
}


const units = ["years", "months", "days", "hours", "minutes"] as const;
const formatter = new Intl.RelativeTimeFormat("en", {style: "narrow"});

// get time difference
const timeAgo = (commitTime: string) => {
  // for old browser which do not support Temporal api, returns commit date
  if (typeof Temporal === "undefined") return commitTime.slice(0,10)
  const now = Temporal.Now.zonedDateTimeISO("UTC");
  const pushed = Temporal.Instant.from(commitTime).toZonedDateTimeISO("UTC");
  const diff = now.until(pushed, { largestUnit: "year" });
  const unit = units.find((u) => diff[u] !== 0);

  return unit ? formatter.format(diff[unit], unit) : "just now";
};

// update time
const subscribe = (update: () => void) => {
  const timer = setInterval(update, 60_000);
  return () => clearInterval(timer);
};

export default function TimeAgo({ commitTime, className }: Props) {
  const timeAgoText = useSyncExternalStore(
    subscribe,
    () => timeAgo(commitTime),
    () => commitTime.slice(0, 10 ),
  );
  return <time dateTime={commitTime} title={commitTime} className={className}>{timeAgoText}</time>;
}
