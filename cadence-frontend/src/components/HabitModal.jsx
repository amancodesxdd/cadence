import { useState } from "react";
import Modal, { ModalClose } from "./Modal";
import { Bell } from "./Icons";
import {
  REMINDER_DAYS,
  cx,
  describeSchedule,
  formatClock,
  parseReminderDays,
} from "../utils";

const TIME_PRESETS = [
  { label: "Morning", time: "08:00" },
  { label: "Midday", time: "12:30" },
  { label: "Evening", time: "18:00" },
  { label: "Night", time: "21:00" },
];

export default function HabitModal({ habit, categories, onClose, onSave, busy }) {
  const [name, setName] = useState(habit?.name || "");
  const [description, setDescription] = useState(habit?.description || "");
  const [categoryId, setCategoryId] = useState(habit?.categoryId ?? "");
  const [reminderEnabled, setReminderEnabled] = useState(
    Boolean(habit?.reminderEnabled)
  );
  const [reminderTime, setReminderTime] = useState(habit?.reminderTime || "08:00");
  const [reminderDays, setReminderDays] = useState(
    parseReminderDays(habit?.reminderDays)
  );
  const [error, setError] = useState("");

  const toggleDay = (day) => {
    setReminderDays((current) =>
      current.includes(day)
        ? current.filter((value) => value !== day)
        : [...current, day].sort((a, b) => a - b)
    );
  };

  const presetDays = (days) => {
    const same =
      days.length === reminderDays.length &&
      days.every((day) => reminderDays.includes(day));
    setReminderDays(same ? [] : days);
  };

  const submit = (event) => {
    event.preventDefault();
    if (!name.trim()) {
      setError("Give your habit a name.");
      return;
    }
    if (reminderEnabled && !reminderTime) {
      setError("Pick a time for your reminder.");
      return;
    }
    onSave({
      name: name.trim(),
      description: description.trim(),
      categoryId: categoryId === "" ? null : Number(categoryId),
      reminderEnabled,
      reminderTime: reminderTime || "",
      reminderDays: reminderDays.join(","),
    });
  };

  const weekdays = [1, 2, 3, 4, 5];
  const weekend = [6, 7];

  return (
    <Modal onClose={onClose} labelledBy="habit-modal-title">
      <div className="modal-head">
        <div>
          <h3 id="habit-modal-title">{habit ? "Edit habit" : "New habit"}</h3>
          <p>
            {habit
              ? "Small adjustments compound."
              : "Start with something you can do on a bad day."}
          </p>
        </div>
        <ModalClose onClose={onClose} />
      </div>
      <form onSubmit={submit}>
        <div className="modal-body">
          {error && <div className="auth-error">{error}</div>}
          <div className="field">
            <label htmlFor="habit-name">Habit name</label>
            <input
              id="habit-name"
              className="input"
              value={name}
              onChange={(event) => {
                setName(event.target.value);
                setError("");
              }}
              placeholder="e.g. Read 10 pages"
              maxLength={100}
              autoFocus
            />
          </div>
          <div className="field">
            <label htmlFor="habit-description">
              Description <span className="muted">(optional)</span>
            </label>
            <textarea
              id="habit-description"
              className="input textarea"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="A short note about why this matters."
              maxLength={500}
            />
          </div>
          <div className="field">
            <label htmlFor="habit-category">Category</label>
            <select
              id="habit-category"
              className="select"
              value={categoryId}
              onChange={(event) => setCategoryId(event.target.value)}
            >
              <option value="">No category</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>

          <div className={cx("reminder-box", reminderEnabled && "is-on")}>
            <div className="reminder-top">
              <div className="reminder-heading">
                <span className="reminder-icon">
                  <Bell size={15} />
                </span>
                <div>
                  <div className="reminder-title">Reminder</div>
                  <p className="reminder-sub">
                    A gentle nudge at a time that fits your day.
                  </p>
                </div>
              </div>
              <div className="reminder-toggle">
                <span className="switch-state" aria-hidden="true">
                  {reminderEnabled ? "On" : "Off"}
                </span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={reminderEnabled}
                  aria-label="Enable reminders"
                  aria-describedby="reminder-note"
                  className={cx("switch", reminderEnabled && "on")}
                  onClick={() => {
                    setReminderEnabled((value) => !value);
                    setError("");
                  }}
                >
                  <span className="switch-knob" />
                </button>
              </div>
            </div>

            {reminderEnabled && (
              <div className="reminder-controls">
                <div className="reminder-time-row">
                  <label htmlFor="habit-reminder-time">Time</label>
                  <input
                    id="habit-reminder-time"
                    type="time"
                    className="input time-input"
                    value={reminderTime}
                    onChange={(event) => setReminderTime(event.target.value)}
                    aria-describedby="reminder-note"
                  />
                </div>

                <div className="time-presets" role="group" aria-label="Quick reminder times">
                  {TIME_PRESETS.map((preset) => (
                    <button
                      key={preset.time}
                      type="button"
                      className={cx(
                        "time-preset",
                        reminderTime === preset.time && "active"
                      )}
                      aria-pressed={reminderTime === preset.time}
                      onClick={() => setReminderTime(preset.time)}
                    >
                      {preset.label}
                      <span className="time-preset-clock">
                        {formatClock(preset.time)}
                      </span>
                    </button>
                  ))}
                </div>

                <div className="reminder-days">
                  <div className="reminder-days-head">
                    <span className="reminder-label" id="reminder-days-label">
                      Repeat
                    </span>
                    <div className="preset-row">
                      <button
                        type="button"
                        className={cx("preset", !reminderDays.length && "active")}
                        aria-pressed={!reminderDays.length}
                        onClick={() => setReminderDays([])}
                      >
                        Every day
                      </button>
                      <button
                        type="button"
                        className={cx(
                          "preset",
                          reminderDays.length === 5 &&
                            weekdays.every((day) => reminderDays.includes(day)) &&
                            "active"
                        )}
                        aria-pressed={
                          reminderDays.length === 5 &&
                          weekdays.every((day) => reminderDays.includes(day))
                        }
                        onClick={() => presetDays(weekdays)}
                      >
                        Weekdays
                      </button>
                      <button
                        type="button"
                        className={cx(
                          "preset",
                          reminderDays.length === 2 &&
                            weekend.every((day) => reminderDays.includes(day)) &&
                            "active"
                        )}
                        aria-pressed={
                          reminderDays.length === 2 &&
                          weekend.every((day) => reminderDays.includes(day))
                        }
                        onClick={() => presetDays(weekend)}
                      >
                        Weekends
                      </button>
                    </div>
                  </div>

                  <div
                    className="day-chips"
                    role="group"
                    aria-labelledby="reminder-days-label"
                    aria-describedby="reminder-note"
                  >
                    {REMINDER_DAYS.map((day) => {
                      const selected = reminderDays.includes(day.value);
                      return (
                        <button
                          key={day.value}
                          type="button"
                          className={cx("day-chip", selected && "on")}
                          aria-pressed={selected}
                          aria-label={day.label}
                          title={day.label}
                          onClick={() => toggleDay(day.value)}
                        >
                          {day.short}
                        </button>
                      );
                    })}
                  </div>
                  <p className="reminder-note" id="reminder-note" aria-live="polite">
                    {describeSchedule(reminderDays)} at{" "}
                    {formatClock(reminderTime || "08:00")}
                    {reminderDays.length === 0
                      ? " — you’ll be nudged daily."
                      : " — nudges only on these days."}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
        <div className="modal-foot">
          <button type="button" className="btn-plain" onClick={onClose}>
            Cancel
          </button>
          <button
            type="submit"
            className="btn btn-primary btn-sm"
            disabled={busy}
            style={{ padding: "0 20px" }}
          >
            {busy ? "Saving…" : habit ? "Save changes" : "Create habit"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
