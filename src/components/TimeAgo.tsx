"use client";

import React, { useSyncExternalStore } from "react";

type Props = {
  commitTime: string;
};

const units = ["years", "months", "days", "hours", "minutes"] as const;
const formatter = new Intl.RelativeTimeFormat("en");

// get time difference
const timeAgo = (commitTime: string) => {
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

export default function TimeAgo({ commitTime }: { commitTime: string }) {
  const timeAgoText = useSyncExternalStore(
    subscribe,
    () => timeAgo(commitTime),
    () => commitTime.slice(0, 10 ),
  );
  return <time dateTime={commitTime}>{timeAgoText}</time>;
}
