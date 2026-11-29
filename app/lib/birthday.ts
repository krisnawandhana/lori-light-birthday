export type MonthDay = { month: number; day: number };

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

/* "28 November". No year: none was given, and an age would be invented. */
export function formatMonthDay({ month, day }: MonthDay) {
  return `${day} ${MONTHS[month - 1]}`;
}

/*
  Whole days from today until the next occurrence, 0 on the day itself.
  Both dates are taken as calendar days in UTC so a daylight-saving change
  between now and then cannot turn 7 days into 6.96.
*/
export function daysUntil({ month, day }: MonthDay, now: Date) {
  const year = now.getFullYear();
  const today = Date.UTC(year, now.getMonth(), now.getDate());
  let next = Date.UTC(year, month - 1, day);
  if (next < today) next = Date.UTC(year + 1, month - 1, day);
  return Math.round((next - today) / 86_400_000);
}
