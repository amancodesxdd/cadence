import { buildHeatmap, todayISO } from "../utils";

export default function Heatmap({ dates, weeks = 12, cell = 11, showLegend = true }) {
  const set = dates instanceof Set ? dates : new Set(dates || []);
  const columns = buildHeatmap(weeks);
  const today = todayISO();

  return (
    <div className="heatmap-block">
      <div
        className="heatmap"
        style={{ "--cell": `${cell}px` }}
        role="img"
        aria-label="Habit completion heatmap"
      >
        {columns.flat().map(({ date, future }) => {
          const completed = set.has(date);
          return (
            <span
              key={date}
              className={[
                "heat-cell",
                completed ? "on" : "",
                future ? "future" : "",
                date === today ? "today" : "",
              ]
                .filter(Boolean)
                .join(" ")}
              title={`${date}${completed ? " — completed" : ""}`}
            />
          );
        })}
      </div>
      {showLegend && (
        <div className="heat-legend">
          <span>Less</span>
          <span className="heat-cell" />
          <span className="heat-cell on" />
          <span>More</span>
        </div>
      )}
    </div>
  );
}
