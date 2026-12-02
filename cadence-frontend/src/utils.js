export function toISO(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function parseISO(iso) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
}

export function todayISO() {
  return toISO(new Date());
}

export function shiftISO(iso, days) {
  const date = parseISO(iso);
  date.setDate(date.getDate() + days);
  return toISO(date);
}

export function diffDays(a, b) {
  return Math.round((parseISO(b) - parseISO(a)) / 86400000);
}

export function lastNDays(n, end = todayISO()) {
  return Array.from({ length: n }, (_, i) => shiftISO(end, -(n - 1 - i)));
}

export function buildHeatmap(weeks = 12, end = todayISO()) {
  const endDate = parseISO(end);
  const mondayOffset = (endDate.getDay() + 6) % 7;
  const mondayThisWeek = shiftISO(end, -mondayOffset);
  const start = shiftISO(mondayThisWeek, -(weeks - 1) * 7);

  const columns = [];
  for (let week = 0; week < weeks; week += 1) {
    const column = [];
    for (let day = 0; day < 7; day += 1) {
      const date = shiftISO(start, week * 7 + day);
      column.push({ date, future: date > end });
    }
    columns.push(column);
  }
  return columns;
}

export function computeStreaks(dates) {
  const set = new Set(dates);
  const sorted = [...set].sort();

  let longest = 0;
  let run = 0;
  let previous = null;

  for (const date of sorted) {
    run = previous && diffDays(previous, date) === 1 ? run + 1 : 1;
    longest = Math.max(longest, run);
    previous = date;
  }

  let current = 0;
  let cursor = todayISO();
  if (!set.has(cursor)) cursor = shiftISO(cursor, -1);
  while (set.has(cursor)) {
    current += 1;
    cursor = shiftISO(cursor, -1);
  }

  return { current, longest, total: sorted.length };
}

export function formatLongDate(iso = todayISO()) {
  return parseISO(iso)
    .toLocaleDateString("en-GB", { weekday: "short", day: "2-digit", month: "short" })
    .toUpperCase();
}

export function formatMonthDay(iso) {
  return parseISO(iso).toLocaleDateString("en-GB", { day: "2-digit", month: "short" });
}

export function relativeDay(iso) {
  const today = todayISO();
  if (iso === today) return "Today";
  if (iso === shiftISO(today, -1)) return "Yesterday";
  return formatMonthDay(iso);
}

export function dayInitial(iso) {
  return ["M", "T", "W", "T", "F", "S", "S"][(parseISO(iso).getDay() + 6) % 7];
}

export function greeting() {
  const hour = new Date().getHours();
  if (hour < 5) return "Still up";
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

export function initials(name = "") {
  return name.trim().slice(0, 2).toUpperCase() || "CD";
}

export function plural(count, singular, pluralForm) {
  return `${count} ${count === 1 ? singular : pluralForm || `${singular}s`}`;
}

export function cx(...values) {
  return values.filter(Boolean).join(" ");
}

/* ---------- reminders ---------- */

export const REMINDER_DAYS = [
  { value: 1, label: "Mon", short: "M" },
  { value: 2, label: "Tue", short: "T" },
  { value: 3, label: "Wed", short: "W" },
  { value: 4, label: "Thu", short: "T" },
  { value: 5, label: "Fri", short: "F" },
  { value: 6, label: "Sat", short: "S" },
  { value: 7, label: "Sun", short: "S" },
];

export function parseReminderDays(value) {
  if (!value) return [];
  return String(value)
    .split(",")
    .map((part) => Number(part.trim()))
    .filter((day) => day >= 1 && day <= 7);
}

export function formatClock(hhmm) {
  if (!hhmm) return "";
  const [hours, minutes] = hhmm.split(":").map(Number);
  const suffix = hours >= 12 ? "PM" : "AM";
  const hour = hours % 12 === 0 ? 12 : hours % 12;
  return `${hour}:${String(minutes).padStart(2, "0")} ${suffix}`;
}

export function describeSchedule(days) {
  if (!days.length) return "Every day";
  const weekdays = [1, 2, 3, 4, 5];
  const weekend = [6, 7];
  if (weekdays.every((day) => days.includes(day)) && days.length === 5) return "Weekdays";
  if (weekend.every((day) => days.includes(day)) && days.length === 2) return "Weekends";
  return days
    .slice()
    .sort((a, b) => a - b)
    .map((day) => REMINDER_DAYS[day - 1].label)
    .join(", ");
}

export function describeReminder(habit) {
  if (!habit?.reminderEnabled || !habit.reminderTime) return "";
  const days = parseReminderDays(habit.reminderDays);
  return `${describeSchedule(days)} · ${formatClock(habit.reminderTime)}`;
}

export function reminderIsOn(habit) {
  return Boolean(habit?.reminderEnabled && habit.reminderTime);
}

/**
 * The next reminder still due today, or null when the day is done.
 * Mirrors the scheduler: an empty day list means every day.
 */
export function nextReminderToday(habits) {
  const now = new Date();
  const isoDay = ((now.getDay() + 6) % 7) + 1;
  const minutesNow = now.getHours() * 60 + now.getMinutes();
  let best = null;

  (habits || []).forEach((habit) => {
    if (!reminderIsOn(habit)) return;
    const days = parseReminderDays(habit.reminderDays);
    if (days.length && !days.includes(isoDay)) return;
    const [hours, minutes] = habit.reminderTime.split(":").map(Number);
    const at = hours * 60 + minutes;
    if (at < minutesNow) return;
    if (!best || at < best.at) best = { habit, at };
  });

  return best;
}

export function timeAgo(iso) {
  if (!iso) return "";
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return "";
  const minutes = Math.floor((Date.now() - then) / 60000);
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days === 1) return "Yesterday";
  if (days < 7) return `${days}d ago`;
  return new Date(iso).toLocaleDateString("en-GB", { day: "2-digit", month: "short" });
}
