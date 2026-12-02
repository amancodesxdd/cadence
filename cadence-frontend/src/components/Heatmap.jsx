import { buildHeatmap, todayISO } from "../utils";

/**
 * A GitHub/LeetCode-style contribution grid.
 *
 * Two modes:
 *  - `dates`: a list/Set of completed dates, rendered as a binary grid.
 *  - `levels`: a date -> 0..4 map (or a function), rendered as a green scale.
 *
 * The grid is green by design so streaks read as growth, not alarm.
 */
export default function Heatmap({
  dates,
  levels,
  weeks = 12,
  cell = 11,
  showLegend = true,
  label = "Habit completion heatmap",
  titleFor,
}) {
  const set = dates instanceof Set ? dates : new Set(dates || []);
  const columns = buildHeatmap(weeks);
  const today = todayISO();

  function levelFor(date) {
    if (levels) {
      const raw = typeof levels === "function" ? levels(date) : levels[date];
      return Math.max(0, Math.min(4, Math.round(Number(raw) || 0)));
    }
    return set.has(date) ? 4 : 0;
  }

  return (
    <div className="heatmap-block">
      <div
        className="heatmap"
        style={{ "--cell": `${cell}px` }}
        role="img"
        aria-label={label}
      >
        {columns.flat().map(({ date, future }) => {
          const level = levelFor(date);
          const title = titleFor
            ? titleFor(date, level)
            : `${date}${level ? " — completed" : ""}`;
          return (
            <span
              key={date}
              className={[
                "heat-cell",
                `level-${level}`,
                future ? "future" : "",
                date === today ? "today" : "",
              ]
                .filter(Boolean)
                .join(" ")}
              title={title}
            />
          );
        })}
      </div>
      {showLegend && (
        <div className="heat-legend">
          <span>Less</span>
          {[0, 1, 2, 3, 4].map((level) => (
            <span key={level} className={`heat-cell level-${level}`} />
          ))}
          <span>More</span>
        </div>
      )}
    </div>
  );
}
