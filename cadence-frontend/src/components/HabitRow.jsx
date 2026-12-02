import { useEffect, useRef, useState } from "react";
import { cx, describeReminder, formatClock, lastNDays, todayISO } from "../utils";
import {
  Archive,
  Bell,
  Calendar,
  Check,
  Flame,
  Menu,
  Pin,
  Restore,
  Trash,
} from "./Icons";

export default function HabitRow({
  habit,
  today: todayProp,
  dates = [],
  streak = { current: 0, longest: 0, total: 0 },
  busy = false,
  archived = false,
  onToggle,
  onOpen,
  onPin,
  onArchive,
  onRestore,
  onDelete,
}) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef(null);
  const today = todayProp || todayISO();
  const done = dates.includes(today);
  const week = lastNDays(7);

  useEffect(() => {
    if (!open) return undefined;
    const handleClick = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) setOpen(false);
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [open]);

  const run = (fn) => {
    setOpen(false);
    fn?.(habit);
  };

  return (
    <div className={cx("habit-row", done && "is-done", habit.pinned && "is-pinned")}>
      {archived ? (
        <span className="check done" aria-hidden="true">
          <Archive size={13} />
        </span>
      ) : (
        <button
          type="button"
          className={cx("check", done && "done", busy && "busy")}
          onClick={() => onToggle(habit)}
          aria-label={done ? `Undo ${habit.name} for today` : `Complete ${habit.name} for today`}
          aria-pressed={done}
        >
          <Check size={14} strokeWidth={2.4} />
        </button>
      )}

      <div
        className="habit-main"
        role="button"
        tabIndex={0}
        onClick={() => onOpen(habit)}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            onOpen(habit);
          }
        }}
      >
        <div className="habit-title-row">
          <span className="habit-name">{habit.name}</span>
          {habit.pinned && <Pin size={12} className="habit-pin" />}
        </div>
        {habit.description && <div className="habit-desc">{habit.description}</div>}
        <div className="habit-meta">
          {habit.categoryName && <span className="tag">{habit.categoryName}</span>}
          <span className={cx("streak-chip", !streak.current && "zero")}>
            <Flame size={11} aria-hidden="true" />
            {streak.current ? `${streak.current} day streak` : "No streak yet"}
          </span>
          {habit.reminderEnabled && habit.reminderTime && (
            <span className="tag reminder-chip" title={describeReminder(habit)}>
              <Bell size={11} aria-hidden="true" />
              <span className="sr-only">Reminder at </span>
              {formatClock(habit.reminderTime)}
            </span>
          )}
          {streak.longest > 0 && <span className="tag">Best {streak.longest}d</span>}
        </div>
      </div>

      <div className="habit-side">
        <div className="week-strip" aria-hidden="true">
          {week.map((date) => (
            <span
              key={date}
              className={cx(
                "week-dot",
                dates.includes(date) && "on",
                date === today && "today"
              )}
            />
          ))}
        </div>
        <div className="menu-wrap" ref={menuRef}>
          <button
            type="button"
            className="icon-btn"
            onClick={() => setOpen((value) => !value)}
            aria-label="Habit actions"
            aria-expanded={open}
          >
            <Menu size={16} />
          </button>
          {open && (
            <div className="dropdown" role="menu">
              <button type="button" onClick={() => run(onOpen)}>
                <Calendar size={14} /> View details
              </button>
              <button type="button" onClick={() => run(onPin)}>
                <Pin size={14} /> {habit.pinned ? "Unpin" : "Pin to top"}
              </button>
              {archived ? (
                <button type="button" onClick={() => run(onRestore)}>
                  <Restore size={14} /> Restore
                </button>
              ) : (
                <button type="button" onClick={() => run(onArchive)}>
                  <Archive size={14} /> Archive
                </button>
              )}
              <div className="dropdown-sep" />
              <button type="button" className="danger" onClick={() => run(onDelete)}>
                <Trash size={14} /> Delete
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
