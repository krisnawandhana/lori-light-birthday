"use client";

import { useSyncExternalStore } from "react";
import { daysUntil, type MonthDay } from "../lib/birthday";

/*
  The page is prerendered, so the server cannot know what day it is for the
  visitor. The server snapshot is null and the count appears after hydration,
  in the visitor's own calendar: a fan's "today" is the day they celebrate.
  A date string is stable for the whole day, so the snapshot does not churn;
  coming back to the tab re-reads it in case midnight passed.
*/
function subscribe(onChange: () => void) {
  document.addEventListener("visibilitychange", onChange);
  return () => document.removeEventListener("visibilitychange", onChange);
}

const todayKey = () => {
  const now = new Date();
  return `${now.getFullYear()}-${now.getMonth()}-${now.getDate()}`;
};

function useDaysUntil(date: MonthDay) {
  const key = useSyncExternalStore(subscribe, todayKey, () => null);
  if (key === null) return null;
  const [y, m, d] = key.split("-").map(Number);
  return daysUntil(date, new Date(y, m, d));
}

/* Beside the date in the profile: how far off it is. */
export function BirthdayCountdown({ date }: { date: MonthDay }) {
  const days = useDaysUntil(date);
  if (days === null) return null;

  return (
    <span className="ml-3 text-sm text-text-secondary">
      {days === 0 ? "today" : days === 1 ? "tomorrow" : `in ${days} days`}
    </span>
  );
}

/* In the hero, on the day only. */
export function BirthdayNote({ date }: { date: MonthDay }) {
  if (useDaysUntil(date) !== 0) return null;

  return (
    <p className="mt-5 font-display text-2xl italic text-lilac">
      And today is my birthday.
    </p>
  );
}
