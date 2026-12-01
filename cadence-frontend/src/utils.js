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
