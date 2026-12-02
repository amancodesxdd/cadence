import Modal, { ModalClose } from "./Modal";
import Heatmap from "./Heatmap";
import { Bell, Check } from "./Icons";
import { describeReminder, cx, relativeDay } from "../utils";

export default function HabitDetail({
  habit,
  dates = [],
  streak = { current: 0, longest: 0, total: 0 },
  onClose,
  onToggleToday,
  doneToday,
  onEdit,
  onArchive,
  onRestore,
  onDelete,
}) {
  const sorted = [...dates].sort().reverse();

  return (
    <Modal onClose={onClose} size="lg" labelledBy="detail-title">
      <div className="detail-hero">
        <div>
          {habit.categoryName && <span className="tag">{habit.categoryName}</span>}
          <h3 id="detail-title" className="detail-title">
            {habit.name}
          </h3>
          {habit.description && <p className="detail-desc">{habit.description}</p>}
        </div>
        <ModalClose onClose={onClose} />
      </div>

      <div className="detail-body">
        <div className="detail-stats">
          <div className="detail-stat green">
            <div className="detail-stat-value">{streak.current}</div>
            <div className="detail-stat-label">Current streak</div>
          </div>
          <div className="detail-stat green">
            <div className="detail-stat-value">{streak.longest}</div>
            <div className="detail-stat-label">Longest streak</div>
          </div>
          <div className="detail-stat">
            <div className="detail-stat-value">{streak.total}</div>
            <div className="detail-stat-label">Total check-ins</div>
          </div>
        </div>

        <div className={cx("detail-reminder", !habit.reminderEnabled && "is-off")}>
          <span className="detail-reminder-icon">
            <Bell size={14} />
          </span>
          <div>
            <div className="detail-reminder-title">
              {habit.reminderEnabled && habit.reminderTime
                ? "Reminder on"
                : "Reminder off"}
            </div>
            <div className="detail-reminder-copy">
              {habit.reminderEnabled && habit.reminderTime
                ? describeReminder(habit)
                : "Turn on a reminder when you edit this habit."}
            </div>
          </div>
        </div>

        <div>
          <div className="detail-section-head">
            <span className="detail-section-title">Last 12 weeks</span>
            <span className="tag">{streak.total} total</span>
          </div>
          <Heatmap dates={dates} weeks={12} cell={14} />
        </div>

        <div>
          <div className="detail-section-head">
            <span className="detail-section-title">Recent check-ins</span>
          </div>
          {sorted.length ? (
            <div className="history-list">
              {sorted.slice(0, 8).map((date) => (
                <div className="history-item" key={date}>
                  <span>{relativeDay(date)}</span>
                  <span className="tag tag-good">
                    <Check size={10} /> Completed
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="confirm-copy">
              No check-ins yet. Today is a good day to start.
            </p>
          )}
        </div>

        <div className="detail-actions">
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => onToggleToday(habit)}
            style={{ padding: "0 20px" }}
          >
            {doneToday ? "Undo today" : "Check in today"}
          </button>
          <button type="button" className="btn-plain" onClick={() => onEdit(habit)}>
            Edit
          </button>
          {habit.archived ? (
            <button type="button" className="btn-plain" onClick={() => onRestore(habit)}>
              Restore
            </button>
          ) : (
            <button type="button" className="btn-plain" onClick={() => onArchive(habit)}>
              Archive
            </button>
          )}
          <button
            type="button"
            className="btn-plain btn-danger"
            onClick={() => onDelete(habit)}
          >
            Delete
          </button>
        </div>
      </div>
    </Modal>
  );
}
