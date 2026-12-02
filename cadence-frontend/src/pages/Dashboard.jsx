import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { api } from "../api";
import {
  cx,
  computeStreaks,
  dayInitial,
  describeReminder,
  formatClock,
  formatLongDate,
  greeting,
  initials,
  lastNDays,
  nextReminderToday,
  parseReminderDays,
  plural,
  reminderIsOn,
  todayISO,
} from "../utils";
import Logo from "../components/Logo";
import ThemeToggle from "../components/ThemeToggle";
import HabitRow from "../components/HabitRow";
import HabitModal from "../components/HabitModal";
import HabitDetail from "../components/HabitDetail";
import CategoryModal from "../components/CategoryModal";
import NotificationBell from "../components/NotificationBell";
import Heatmap from "../components/Heatmap";
import Modal, { ModalClose } from "../components/Modal";
import {
  Archive,
  ArrowUpRight,
  Bell,
  Calendar,
  Check,
  ChevronDown,
  Flame,
  Grid,
  Logout,
  Plus,
  Restore,
  Search,
  User,
} from "../components/Icons";

function CategoriesView({ categories, habits, onOpen, onManage }) {
  return (
    <div className="cat-grid">
      {categories.map((category) => {
        const count = habits.filter((habit) => habit.categoryId === category.id).length;
        return (
          <button
            type="button"
            className="cat-card"
            key={category.id}
            onClick={() => onOpen(category.id)}
          >
            <div className="cat-card-top">
              <span className="cat-card-mark" />
              <span className="cat-card-count">{plural(count, "habit")}</span>
            </div>
            <div className="cat-card-name">{category.name}</div>
            <div className="cat-card-foot">
              <span>View habits</span>
              <ArrowUpRight size={14} />
            </div>
          </button>
        );
      })}
      <button type="button" className="cat-card-add" onClick={onManage}>
        <Plus size={22} />
        <span className="mono" style={{ marginTop: 10 }}>
          New category
        </span>
      </button>
    </div>
  );
}

function RemindersView({ habits, busyId, onToggle, onEdit, onCreate }) {
  const on = habits.filter(reminderIsOn);
  const next = nextReminderToday(habits);
  const isoDay = ((new Date().getDay() + 6) % 7) + 1;
  const dueToday = on.filter((habit) => {
    const days = parseReminderDays(habit.reminderDays);
    return days.length === 0 || days.includes(isoDay);
  });
  const sorted = [...habits].sort((a, b) => {
    if (reminderIsOn(a) !== reminderIsOn(b)) return reminderIsOn(a) ? -1 : 1;
    return (a.reminderTime || "99:99").localeCompare(b.reminderTime || "99:99");
  });

  return (
    <div className="reminder-page">
      <div className="reminder-overview">
        <div className="reminder-overview-main">
          <span className="eyebrow">Nudges</span>
          <h2 className="reminder-overview-title">A nudge, not a nag.</h2>
          <p className="reminder-overview-copy">
            {next ? (
              <>
                Next up: <strong>{next.habit.name}</strong> at{" "}
                {formatClock(next.habit.reminderTime)}.
              </>
            ) : (
              "Nothing else due today. Enjoy the quiet."
            )}
          </p>
        </div>
        <div className="reminder-overview-stats">
          <div className="reminder-overview-stat">
            <strong>{on.length}</strong>
            <span>Reminders on</span>
          </div>
          <div className="reminder-overview-stat">
            <strong>{dueToday.length}</strong>
            <span>Due today</span>
          </div>
          <div className="reminder-overview-stat">
            <strong>{habits.length - on.length}</strong>
            <span>Without a nudge</span>
          </div>
        </div>
      </div>

      <div className="panel">
        <div className="panel-head">
          <div className="panel-head-left">
            <span className="panel-title">Your reminders</span>
            <span className="panel-sub">
              {on.length} on · {habits.length} habits
            </span>
          </div>
          <button
            type="button"
            className="btn-plain"
            onClick={onCreate}
            style={{ height: 36, padding: "0 14px", fontSize: 12.5 }}
          >
            <Plus size={14} /> New habit
          </button>
        </div>

        {habits.length ? (
          <div className="reminder-list">
            {sorted.map((habit) => {
              const active = reminderIsOn(habit);
              return (
                <div
                  className={cx("reminder-item", !active && "off")}
                  key={habit.id}
                >
                  <span className={cx("reminder-item-icon", active && "on")}>
                    <Bell size={15} />
                  </span>
                  <div className="reminder-item-main">
                    <div className="reminder-item-name">{habit.name}</div>
                    <div className="reminder-item-meta">
                      {active
                        ? describeReminder(habit)
                        : "No reminder yet. Turn it on to get a nudge."}
                    </div>
                  </div>
                  <button
                    type="button"
                    className="btn-plain reminder-edit"
                    onClick={() => onEdit(habit)}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={active}
                    aria-label={`${
                      active ? "Disable" : "Enable"
                    } reminder for ${habit.name}`}
                    className={cx("switch", active && "on")}
                    disabled={busyId === habit.id}
                    onClick={() => onToggle(habit)}
                  >
                    <span className="switch-knob" />
                  </button>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="empty">
            <div className="empty-mark">
              <Bell size={20} />
            </div>
            <h3 className="empty-title">No habits to remind you about</h3>
            <p className="empty-copy">
              Create a habit first, then pick a time that fits your day.
            </p>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={onCreate}
              style={{ padding: "0 18px" }}
            >
              <Plus size={14} /> New habit
            </button>
          </div>
        )}
      </div>

      <p className="reminder-footnote">
        Cadence checks every 30 seconds. If a habit is still unchecked after its
        reminder window closes, it lands in your notification bell as missed.
      </p>
    </div>
  );
}

function ConsistencyPanel({ habits, categories, completions }) {
  const [categoryId, setCategoryId] = useState("all");
  const [habitId, setHabitId] = useState("all");

  const inCategory = useMemo(
    () =>
      categoryId === "all"
        ? habits
        : habits.filter((habit) => habit.categoryId === Number(categoryId)),
    [habits, categoryId]
  );

  const selected = useMemo(
    () =>
      habitId === "all"
        ? inCategory
        : inCategory.filter((habit) => habit.id === Number(habitId)),
    [inCategory, habitId]
  );

  const { levels, counts } = useMemo(() => {
    const countMap = {};
    selected.forEach((habit) => {
      (completions[habit.id] || []).forEach((date) => {
        countMap[date] = (countMap[date] || 0) + 1;
      });
    });

    const total = selected.length || 1;
    const levelMap = {};
    Object.entries(countMap).forEach(([date, count]) => {
      const ratio = count / total;
      levelMap[date] =
        ratio >= 0.85 ? 4 : ratio >= 0.6 ? 3 : ratio >= 0.3 ? 2 : 1;
    });

    return { levels: levelMap, counts: countMap };
  }, [selected, completions]);

  const totalCheckIns = selected.reduce(
    (sum, habit) => sum + (completions[habit.id] || []).length,
    0
  );

  const selectedHabit =
    habitId === "all"
      ? null
      : inCategory.find((habit) => habit.id === Number(habitId));
  const selectedCategory =
    categoryId === "all"
      ? null
      : categories.find((category) => category.id === Number(categoryId));
  const scopeLabel = selectedHabit?.name || selectedCategory?.name || "All habits";

  return (
    <div className="panel consistency-panel">
      <div className="panel-head consistency-head">
        <div className="panel-head-left">
          <span className="panel-title">Consistency</span>
          <span className="panel-sub">{scopeLabel} · last 26 weeks</span>
        </div>
        <div className="heat-filters">
          <label className="heat-filter">
            <span className="sr-only">Filter heatmap by category</span>
            <select
              className="select heat-select"
              value={categoryId}
              onChange={(event) => {
                setCategoryId(event.target.value);
                setHabitId("all");
              }}
            >
              <option value="all">All categories</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </label>
          <label className="heat-filter">
            <span className="sr-only">Filter heatmap by habit</span>
            <select
              className="select heat-select"
              value={habitId}
              onChange={(event) => setHabitId(event.target.value)}
            >
              <option value="all">All habits</option>
              {inCategory.map((habit) => (
                <option key={habit.id} value={habit.id}>
                  {habit.name}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      <div className="consistency-body">
        {selected.length ? (
          <>
            <div className="consistency-meta">
              <span className="tag tag-good">
                {plural(totalCheckIns, "check-in")}
              </span>
              <span className="consistency-hint">
                {selected.length === 1
                  ? "Green means the habit was checked off that day."
                  : `Green intensity tracks how many of these ${selected.length} habits you completed each day.`}
              </span>
            </div>
            <Heatmap
              levels={levels}
              weeks={26}
              cell={14}
              label={`Completion heatmap for ${scopeLabel}`}
              titleFor={(date, level) => {
                const count = counts[date] || 0;
                if (!count) return `${date} — no check-ins`;
                return `${date} — ${plural(count, "check-in")}${
                  level >= 4 ? " · perfect day" : ""
                }`;
              }}
            />
          </>
        ) : (
          <p className="empty-copy" style={{ padding: "16px 0" }}>
            No habits in this category yet.
          </p>
        )}
      </div>
    </div>
  );
}

function ProfileView({
  session,
  profile,
  theme,
  onToggleTheme,
  pushEnabled,
  canPush,
  onEnablePush,
  remindersCount,
  activeCount,
  totalCheckIns,
  bestStreak,
  longestStreak,
  trackingSince,
  heatLevels = {},
  heatCounts = {},
  heatWeeks = 26,
  onManageReminders,
  onLogout,
}) {
  const email =
    profile?.email && !profile.email.endsWith("@cadence.local")
      ? profile.email
      : "Local account";

  return (
    <div className="profile-page">
      <div className="profile-hero">
        <span className="profile-avatar">{initials(session.username)}</span>
        <div className="profile-identity">
          <span className="eyebrow">Account</span>
          <h2 className="profile-name">
            {profile?.username || session.username}
            <span className="dot">.</span>
          </h2>
          <div className="profile-tags">
            <span className="tag">
              {profile?.role ? profile.role.toLowerCase() : "member"}
            </span>
            <span className="tag">{email}</span>
            {trackingSince && <span className="tag">Tracking since {trackingSince}</span>}
          </div>
        </div>
        <button type="button" className="btn-plain profile-signout" onClick={onLogout}>
          <Logout size={14} /> Sign out
        </button>
      </div>

      <div className="profile-grid">
        <div className="panel">
          <div className="panel-head">
            <div className="panel-head-left">
              <span className="panel-title">At a glance</span>
            </div>
          </div>
          <div className="profile-stats">
            <div className="profile-stat">
              <strong>{activeCount}</strong>
              <span>Active habits</span>
            </div>
            <div className="profile-stat">
              <strong>{totalCheckIns}</strong>
              <span>Total check-ins</span>
            </div>
            <div className="profile-stat good">
              <strong>{bestStreak}</strong>
              <span>Best current streak</span>
            </div>
            <div className="profile-stat good">
              <strong>{longestStreak}</strong>
              <span>Longest streak</span>
            </div>
          </div>
        </div>

        <div className="panel">
          <div className="panel-head">
            <div className="panel-head-left">
              <span className="panel-title">Preferences</span>
            </div>
          </div>
          <div className="profile-rows">
            <div className="profile-row">
              <div className="profile-row-main">
                <div className="profile-row-title">Appearance</div>
                <div className="profile-row-copy">
                  {theme === "dark" ? "Dark, low-glare" : "Warm light paper"}
                </div>
              </div>
              <ThemeToggle theme={theme} onToggle={onToggleTheme} />
            </div>
            <div className="profile-row">
              <div className="profile-row-main">
                <div className="profile-row-title">Desktop alerts</div>
                <div className="profile-row-copy">
                  {pushEnabled
                    ? "On — reminders can reach you outside this tab."
                    : "Off — reminders stay in the bell."}
                </div>
              </div>
              {canPush && !pushEnabled ? (
                <button type="button" className="btn-plain" onClick={onEnablePush}>
                  Enable
                </button>
              ) : (
                <span className={cx("tag", pushEnabled && "tag-good")}>
                  {pushEnabled ? "On" : "In-app only"}
                </span>
              )}
            </div>
            <div className="profile-row">
              <div className="profile-row-main">
                <div className="profile-row-title">Reminders</div>
                <div className="profile-row-copy">
                  {remindersCount
                    ? `${plural(remindersCount, "habit")} ${
                        remindersCount === 1 ? "has" : "have"
                      } a nudge.`
                    : "No reminders yet. Set one when you’re ready."}
                </div>
              </div>
              <button type="button" className="btn-plain" onClick={onManageReminders}>
                Manage
              </button>
            </div>
          </div>
        </div>

        <div className="panel profile-wide">
          <div className="panel-head">
            <div className="panel-head-left">
              <span className="panel-title">Consistency</span>
              <span className="panel-sub">Last {heatWeeks} weeks</span>
            </div>
            <span className="tag tag-good">
              {plural(totalCheckIns, "check-in")}
            </span>
          </div>
          <div className="profile-heat">
            <Heatmap
              levels={heatLevels}
              weeks={heatWeeks}
              cell={14}
              label="All habits completion heatmap"
              titleFor={(date, level) => {
                const count = heatCounts?.[date] || 0;
                if (!count) return `${date} — no check-ins`;
                return `${date} — ${plural(count, "check-in")}${
                  level >= 4 ? " · perfect day" : ""
                }`;
              }}
            />
          </div>
        </div>

        <div className="panel profile-wide">
          <div className="panel-head">
            <div className="panel-head-left">
              <span className="panel-title">Account details</span>
            </div>
          </div>
          <div className="profile-rows">
            <div className="profile-row">
              <span className="profile-row-title">Username</span>
              <span className="profile-row-value">
                {profile?.username || session.username}
              </span>
            </div>
            <div className="profile-row">
              <span className="profile-row-title">Email</span>
              <span className="profile-row-value">{email}</span>
            </div>
            <div className="profile-row">
              <span className="profile-row-title">Sign-in</span>
              <span className="profile-row-value">JWT · 24-hour session</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Sidebar({
  week,
  weekTotal,
  activeHabits,
  completions,
  categories,
  best,
  bestStreak,
  onManage,
  onSelectCategory,
}) {
  return (
    <aside className="side">
      <div className="side-card">
        <div className="side-head">
          <span className="side-title">This week</span>
          <span className="side-link">{formatLongDate()}</span>
        </div>
        <div className="week-bars">
          {week.map((date) => {
            const count = activeHabits.filter((habit) =>
              (completions[habit.id] || []).includes(date)
            ).length;
            const pct = activeHabits.length
              ? Math.round((count / activeHabits.length) * 100)
              : 0;
            return (
              <div className="week-bar-col" key={date}>
                <div className="week-bar-track">
                  <div
                    className={cx("week-bar-fill", pct === 0 && "zero")}
                    style={{ height: `${pct}%` }}
                  />
                </div>
                <span className={cx("week-bar-label", date === todayISO() && "today")}>
                  {dayInitial(date)}
                </span>
              </div>
            );
          })}
        </div>
        <div className="week-summary">
          <strong>{weekTotal}</strong>
          <span>check-ins this week</span>
        </div>
      </div>

      <div className="side-card">
        <div className="side-head">
          <span className="side-title">Categories</span>
          <button type="button" className="side-link" onClick={onManage}>
            Manage
          </button>
        </div>
        {categories.length ? (
          <div className="cat-list">
            {categories.slice(0, 6).map((category) => (
              <button
                type="button"
                className="cat-item"
                key={category.id}
                onClick={() => onSelectCategory(category.id)}
              >
                <span className="cat-swatch" />
                <span className="cat-name">{category.name}</span>
                <span className="cat-count">
                  {
                    activeHabits.filter((habit) => habit.categoryId === category.id)
                      .length
                  }
                </span>
              </button>
            ))}
          </div>
        ) : (
          <p className="empty-copy" style={{ fontSize: 12.5 }}>
            No categories yet. Group habits by area of life.
          </p>
        )}
      </div>

      <div className="side-card">
        <div className="side-head">
          <span className="side-title">Longest active streak</span>
        </div>
        {best && bestStreak > 0 ? (
          <div className="best-streak">
            <div>
              <div className="best-streak-value">{bestStreak}</div>
              <div className="best-streak-unit">days</div>
            </div>
            <div className="best-streak-name">{best.habit.name}</div>
          </div>
        ) : (
          <p className="empty-copy" style={{ fontSize: 12.5 }}>
            Check in today to start one.
          </p>
        )}
      </div>

      <div
        className="side-card"
        style={{
          background: "var(--preview-bg)",
          color: "var(--preview-text)",
          borderColor: "var(--preview-line)",
        }}
      >
        <div className="side-title" style={{ color: "var(--preview-muted)" }}>
          A note
        </div>
        <p
          style={{
            marginTop: 10,
            fontSize: 13.5,
            lineHeight: 1.6,
            color: "var(--preview-muted)",
          }}
        >
          “Consistency is not a personality trait. It’s a system you can design.”
        </p>
        <div
          className="mono"
          style={{ marginTop: 12, color: "var(--preview-text)", fontSize: 9 }}
        >
          — The Cadence principle
        </div>
      </div>
    </aside>
  );
}

function EmptyState({
  view,
  query,
  categoryFilter,
  categories,
  archivedCount,
  onClear,
  onCreate,
}) {
  if (query.trim()) {
    return (
      <div className="empty">
        <div className="empty-mark">
          <Search size={20} />
        </div>
        <h3 className="empty-title">Nothing matches “{query}”</h3>
        <p className="empty-copy">Try a different word, or clear the search.</p>
        <button type="button" className="btn-plain" onClick={onClear}>
          Clear search
        </button>
      </div>
    );
  }

  if (view === "archived") {
    return (
      <div className="empty">
        <div className="empty-mark">
          <Archive size={20} />
        </div>
        <h3 className="empty-title">Nothing archived</h3>
        <p className="empty-copy">
          When you archive a habit, it lands here with its history intact.
        </p>
      </div>
    );
  }

  if (categoryFilter) {
    const category = categories.find((item) => item.id === categoryFilter);
    return (
      <div className="empty">
        <div className="empty-mark">
          <Grid size={20} />
        </div>
        <h3 className="empty-title">No habits in this category</h3>
        <p className="empty-copy">
          Add a habit and assign it to “{category?.name}”.
        </p>
        <button
          type="button"
          className="btn btn-primary btn-sm"
          onClick={onCreate}
          style={{ padding: "0 18px" }}
        >
          <Plus size={14} /> New habit
        </button>
      </div>
    );
  }

  if (archivedCount > 0) {
    return (
      <div className="empty">
        <div className="empty-mark">
          <Archive size={20} />
        </div>
        <h3 className="empty-title">No active habits</h3>
        <p className="empty-copy">
          {plural(archivedCount, "habit")} sitting in the archive. Restore one, or
          start something new.
        </p>
        <button
          type="button"
          className="btn btn-primary btn-sm"
          onClick={onCreate}
          style={{ padding: "0 18px" }}
        >
          <Plus size={14} /> New habit
        </button>
      </div>
    );
  }

  return (
    <div className="empty">
      <div className="empty-mark">
        <Plus size={20} />
      </div>
      <h3 className="empty-title">Your first habit is the hardest</h3>
      <p className="empty-copy">
        Make it small. Something you can do on a bad day. You can always scale up
        later.
      </p>
      <button type="button" className="btn btn-primary" onClick={onCreate}>
        <span>Create a habit</span>
        <span className="btn-arrow">
          <ArrowUpRight size={16} />
        </span>
      </button>
    </div>
  );
}

export default function Dashboard({ session, theme, onToggleTheme, onLogout, toast }) {
  const [habits, setHabits] = useState([]);
  const [categories, setCategories] = useState([]);
  const [completions, setCompletions] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [view, setView] = useState("today");
  const [categoryFilter, setCategoryFilter] = useState(null);
  const [query, setQuery] = useState("");
  const [busyId, setBusyId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [modal, setModal] = useState(null);
  const [userOpen, setUserOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [profile, setProfile] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [unread, setUnread] = useState(0);
  const [notifOpen, setNotifOpen] = useState(false);
  const [pushEnabled, setPushEnabled] = useState(
    typeof window !== "undefined" &&
      "Notification" in window &&
      window.Notification.permission === "granted"
  );
  const userMenuRef = useRef(null);
  const notifRef = useRef(null);
  const notifiedIds = useRef(new Set());
  const notificationsPrimed = useRef(false);

  const [today, setToday] = useState(() => todayISO());

  const load = useCallback(async (showSpinner = true) => {
    if (showSpinner) setLoading(true);
    try {
      const [habitList, categoryList] = await Promise.all([
        api.habits(),
        api.categories(),
      ]);

      const pairs = await Promise.all(
        (habitList || []).map(async (habit) => {
          try {
            const list = await api.completions(habit.id);
            return [habit.id, (list || []).map((entry) => entry.completionDate)];
          } catch {
            return [habit.id, []];
          }
        })
      );

      setHabits(habitList || []);
      setCategories(categoryList || []);
      setCompletions(Object.fromEntries(pairs));
      setError("");
    } catch (err) {
      if (err.status !== 401) setError(err.message);
    } finally {
      if (showSpinner) setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  // Roll the dashboard over at local midnight so yesterday's check-ins never
  // look like today's. Re-arms whenever the day changes.
  useEffect(() => {
    const now = new Date();
    const nextMidnight = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate() + 1,
      0,
      0,
      1
    );
    const timer = window.setTimeout(
      () => {
        setToday(todayISO());
        load(false);
      },
      Math.max(1000, nextMidnight.getTime() - now.getTime())
    );
    return () => window.clearTimeout(timer);
  }, [today, load]);

  // Coming back to the tab the next morning refreshes immediately instead of
  // waiting for the next midnight timer.
  useEffect(() => {
    const refreshIfNewDay = () => {
      if (document.visibilityState && document.visibilityState !== "visible") {
        return;
      }
      const current = todayISO();
      if (current !== today) {
        setToday(current);
        load(false);
      }
    };
    window.addEventListener("focus", refreshIfNewDay);
    document.addEventListener("visibilitychange", refreshIfNewDay);
    return () => {
      window.removeEventListener("focus", refreshIfNewDay);
      document.removeEventListener("visibilitychange", refreshIfNewDay);
    };
  }, [today, load]);

  useEffect(() => {
    api
      .profile()
      .then(setProfile)
      .catch(() => {
        // The profile screen falls back to the username from the session.
      });
  }, []);

  const loadNotifications = useCallback(async () => {
    try {
      const [list, count] = await Promise.all([
        api.notifications(),
        api.unreadNotificationCount(),
      ]);
      const items = list || [];
      setNotifications(items);
      setUnread(count?.count ?? items.filter((item) => !item.read).length);

      // Fire one native desktop alert per new notification. The first load
      // only primes the seen-set, so old alerts don't replay on every refresh.
      const canNotify =
        "Notification" in window && window.Notification.permission === "granted";
      if (!notificationsPrimed.current) {
        items.forEach((item) => notifiedIds.current.add(item.id));
        notificationsPrimed.current = true;
        return;
      }
      items.forEach((item) => {
        if (notifiedIds.current.has(item.id) || item.read) return;
        notifiedIds.current.add(item.id);
        if (!canNotify) return;
        try {
          new window.Notification(item.title, { body: item.body || "" });
        } catch {
          // Some browsers require a service worker; in-app alerts still work.
        }
      });
    } catch {
      // Notifications are best-effort; a failure must not break the dashboard.
    }
  }, []);

  useEffect(() => {
    loadNotifications();
    const interval = window.setInterval(loadNotifications, 30000);
    const onFocus = () => loadNotifications();
    window.addEventListener("focus", onFocus);
    return () => {
      window.clearInterval(interval);
      window.removeEventListener("focus", onFocus);
    };
  }, [loadNotifications]);

  useEffect(() => {
    if (!notifOpen) return undefined;
    const handleClick = (event) => {
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setNotifOpen(false);
      }
    };
    const handleKey = (event) => {
      if (event.key === "Escape") setNotifOpen(false);
    };
    document.addEventListener("mousedown", handleClick);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleClick);
      document.removeEventListener("keydown", handleKey);
    };
  }, [notifOpen]);

  useEffect(() => {
    if (!userOpen) return undefined;
    const handleClick = (event) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target)) {
        setUserOpen(false);
      }
    };
    const handleKey = (event) => {
      if (event.key === "Escape") setUserOpen(false);
    };
    document.addEventListener("mousedown", handleClick);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleClick);
      document.removeEventListener("keydown", handleKey);
    };
  }, [userOpen]);

  const activeHabits = useMemo(() => habits.filter((habit) => !habit.archived), [habits]);
  const archivedHabits = useMemo(() => habits.filter((habit) => habit.archived), [habits]);

  const streaks = useMemo(() => {
    const map = {};
    habits.forEach((habit) => {
      map[habit.id] = computeStreaks(completions[habit.id] || []);
    });
    return map;
  }, [habits, completions, today]);

  const doneToday = activeHabits.filter((habit) =>
    (completions[habit.id] || []).includes(today)
  ).length;

  const best = activeHabits.reduce((current, habit) => {
    const value = streaks[habit.id]?.current || 0;
    if (!current || value > current.value) return { habit, value };
    return current;
  }, null);
  const bestStreak = best?.value || 0;

  const week = lastNDays(7);
  const weekTotal = week.reduce(
    (sum, date) =>
      sum +
      activeHabits.filter((habit) => (completions[habit.id] || []).includes(date))
        .length,
    0
  );

  const totalCheckIns = useMemo(
    () =>
      habits.reduce(
        (sum, habit) => sum + (completions[habit.id] || []).length,
        0
      ),
    [habits, completions]
  );

  const longestStreak = useMemo(
    () =>
      habits.reduce(
        (bestValue, habit) =>
          Math.max(bestValue, streaks[habit.id]?.longest || 0),
        0
      ),
    [habits, streaks]
  );

  const remindersOn = activeHabits.filter(reminderIsOn).length;

  // LeetCode-style grid: how much of the active habit list was checked off
  // each day. Intensity (1-4) scales with that day's completion ratio.
  const heat = useMemo(() => {
    const counts = {};
    activeHabits.forEach((habit) => {
      (completions[habit.id] || []).forEach((date) => {
        counts[date] = (counts[date] || 0) + 1;
      });
    });

    const total = activeHabits.length || 1;
    const levels = {};
    Object.entries(counts).forEach(([date, count]) => {
      const ratio = count / total;
      levels[date] =
        ratio >= 0.85 ? 4 : ratio >= 0.6 ? 3 : ratio >= 0.3 ? 2 : 1;
    });

    return { counts, levels };
  }, [activeHabits, completions]);

  const trackingSince = useMemo(() => {
    const dates = habits
      .map((habit) => habit.createdAt)
      .filter(Boolean)
      .map((value) => new Date(value).getTime())
      .filter((value) => !Number.isNaN(value));
    if (!dates.length) return "";
    return new Date(Math.min(...dates)).toLocaleDateString("en-GB", {
      month: "short",
      year: "numeric",
    });
  }, [habits]);

  const visibleHabits = useMemo(() => {
    const source = view === "archived" ? archivedHabits : activeHabits;
    const normalized = query.trim().toLowerCase();

    return source
      .filter(
        (habit) =>
          view !== "today" || !categoryFilter || habit.categoryId === categoryFilter
      )
      .filter((habit) => {
        if (!normalized) return true;
        return (
          habit.name.toLowerCase().includes(normalized) ||
          (habit.description || "").toLowerCase().includes(normalized)
        );
      })
      .sort((a, b) => {
        if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
        return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
      });
  }, [view, activeHabits, archivedHabits, categoryFilter, query]);

  async function toggleToday(habit) {
    // Use the date at click time. A tab left open across midnight must not
    // mark yesterday by mistake.
    const date = todayISO();
    if (date !== today) setToday(date);
    const dates = completions[habit.id] || [];
    const done = dates.includes(date);
    setBusyId(habit.id);
    try {
      if (done) {
        await api.undoComplete(habit.id, date);
        setCompletions((current) => ({
          ...current,
          [habit.id]: (current[habit.id] || []).filter((value) => value !== date),
        }));
        toast("Unchecked for today.");
      } else {
        await api.markComplete(habit.id, date);
        setCompletions((current) => ({
          ...current,
          [habit.id]: [...(current[habit.id] || []), date],
        }));
        toast("Nice. Keep the streak alive.");
      }
    } catch (err) {
      toast(err.message, "error");
    } finally {
      setBusyId(null);
    }
  }

  async function togglePin(habit) {
    try {
      const updated = habit.pinned
        ? await api.unpinHabit(habit.id)
        : await api.pinHabit(habit.id);
      setHabits((current) =>
        current.map((item) => (item.id === habit.id ? updated : item))
      );
      toast(updated.pinned ? "Pinned to the top." : "Unpinned.");
    } catch (err) {
      toast(err.message, "error");
    }
  }

  async function toggleReminder(habit) {
    const enabling = !reminderIsOn(habit);
    setBusyId(habit.id);
    try {
      const updated = await api.updateHabit(habit.id, {
        name: habit.name,
        description: habit.description || "",
        reminderEnabled: enabling,
        reminderTime: habit.reminderTime || "08:00",
        reminderDays: habit.reminderDays || "",
      });
      setHabits((current) =>
        current.map((item) => (item.id === habit.id ? updated : item))
      );
      toast(
        enabling
          ? `Reminder on for ${habit.name}.`
          : `Reminder off for ${habit.name}.`
      );
    } catch (err) {
      toast(err.message, "error");
    } finally {
      setBusyId(null);
    }
  }

  async function archiveHabit(habit) {
    try {
      const updated = await api.archiveHabit(habit.id);
      setHabits((current) =>
        current.map((item) => (item.id === habit.id ? updated : item))
      );
      if (modal?.type === "detail" && modal.habit.id === habit.id) setModal(null);
      toast("Habit archived.");
    } catch (err) {
      toast(err.message, "error");
    }
  }

  async function restoreHabit(habit) {
    try {
      const updated = await api.restoreHabit(habit.id);
      setHabits((current) =>
        current.map((item) => (item.id === habit.id ? updated : item))
      );
      if (modal?.type === "detail" && modal.habit.id === habit.id) setModal(null);
      toast("Habit restored.");
    } catch (err) {
      toast(err.message, "error");
    }
  }

  async function removeHabit(habit) {
    try {
      await api.deleteHabit(habit.id);
      setHabits((current) => current.filter((item) => item.id !== habit.id));
      setCompletions((current) => {
        const next = { ...current };
        delete next[habit.id];
        return next;
      });
      if (modal?.type === "detail" && modal.habit.id === habit.id) setModal(null);
      toast("Habit deleted.");
    } catch (err) {
      toast(err.message, "error");
    }
  }

  async function saveHabit(form) {
    setSaving(true);
    try {
      const payload = {
        name: form.name,
        description: form.description,
        reminderEnabled: form.reminderEnabled,
        reminderTime: form.reminderTime,
        reminderDays: form.reminderDays,
      };
      let saved;
      if (modal?.type === "habit" && modal.habit) {
        saved = await api.updateHabit(modal.habit.id, payload);
      } else {
        saved = await api.createHabit(payload);
      }

      await api.assignCategory(saved.id, form.categoryId);
      setModal(null);
      toast(modal?.habit ? "Habit updated." : "Habit created.");
      await load(false);
      await loadNotifications();
    } catch (err) {
      toast(err.message, "error");
    } finally {
      setSaving(false);
    }
  }

  async function openNotification(item) {
    if (!item.read) {
      setNotifications((current) =>
        current.map((entry) =>
          entry.id === item.id ? { ...entry, read: true } : entry
        )
      );
      setUnread((current) => Math.max(0, current - 1));
      try {
        await api.markNotificationRead(item.id);
      } catch {
        // Next poll will resync.
      }
    }
    setNotifOpen(false);
    if (item.habitId) {
      const habit = habits.find((entry) => entry.id === item.habitId);
      if (habit) setModal({ type: "detail", habit });
    }
  }

  async function markAllRead() {
    setNotifications((current) =>
      current.map((entry) => ({ ...entry, read: true }))
    );
    setUnread(0);
    try {
      await api.markAllNotificationsRead();
    } catch {
      loadNotifications();
    }
  }

  async function enableDesktopAlerts() {
    if (!("Notification" in window)) return;
    try {
      const permission = await window.Notification.requestPermission();
      const granted = permission === "granted";
      setPushEnabled(granted);
      if (granted) {
        new window.Notification("Desktop alerts are on", {
          body: "Cadence will nudge you when a reminder is due.",
        });
      }
    } catch {
      setPushEnabled(false);
    }
  }

  async function createCategory(name) {
    try {
      const created = await api.createCategory(name);
      toast("Category created.");
      await load(false);
      return created;
    } catch (err) {
      toast(err.message, "error");
      throw err;
    }
  }

  async function renameCategory(id, name) {
    try {
      const updated = await api.updateCategory(id, name);
      toast("Category renamed.");
      await load(false);
      return updated;
    } catch (err) {
      toast(err.message, "error");
      throw err;
    }
  }

  async function deleteCategory(id) {
    try {
      await api.deleteCategory(id);
      if (categoryFilter === id) setCategoryFilter(null);
      toast("Category deleted.");
      await load(false);
    } catch (err) {
      toast(err.message, "error");
    }
  }

  function openDeleteHabit(habit) {
    setModal({
      type: "confirm",
      title: "Delete habit?",
      copy: (
        <>
          This permanently removes <strong>{habit.name}</strong> and every
          check-in attached to it. This can’t be undone.
        </>
      ),
      confirmLabel: "Delete habit",
      onConfirm: () => {
        setModal(null);
        removeHabit(habit);
      },
    });
  }

  return (
    <div className="app-shell">
      <header className="app-nav">
        <div className="container app-nav-inner">
          <Logo onClick={() => setView("today")} />

          <nav className="app-tabs" aria-label="Views">
            <button
              type="button"
              className={cx("app-tab", view === "today" && "active")}
              aria-label="Today"
              aria-pressed={view === "today"}
              onClick={() => {
                setView("today");
                setCategoryFilter(null);
              }}
            >
              <Calendar size={14} />
              <span>Today</span>
            </button>
            <button
              type="button"
              className={cx("app-tab", view === "reminders" && "active")}
              aria-label="Reminders"
              aria-pressed={view === "reminders"}
              onClick={() => setView("reminders")}
            >
              <Bell size={14} />
              <span>Reminders</span>
            </button>
            <button
              type="button"
              className={cx("app-tab", view === "categories" && "active")}
              aria-label="Categories"
              aria-pressed={view === "categories"}
              onClick={() => setView("categories")}
            >
              <Grid size={14} />
              <span>Categories</span>
            </button>
            <button
              type="button"
              className={cx("app-tab", view === "archived" && "active")}
              aria-label="Archived habits"
              aria-pressed={view === "archived"}
              onClick={() => setView("archived")}
            >
              <Archive size={14} />
              <span>Archived</span>
            </button>
          </nav>

          <div className="app-nav-right">
            <div className={cx("search", searchOpen && "open")}>
              <Search size={15} className="search-icon" />
              <input
                className="input"
                placeholder="Search habits…"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                onFocus={() => setSearchOpen(true)}
                onBlur={() => {
                  if (!query) setSearchOpen(false);
                }}
                aria-label="Search habits"
              />
            </div>

            <ThemeToggle theme={theme} onToggle={onToggleTheme} compact />

            <NotificationBell
              items={notifications}
              unread={unread}
              open={notifOpen}
              onToggle={() => setNotifOpen((value) => !value)}
              onMarkRead={openNotification}
              onMarkAll={markAllRead}
              canPush={typeof window !== "undefined" && "Notification" in window}
              pushEnabled={pushEnabled}
              onEnablePush={enableDesktopAlerts}
              containerRef={notifRef}
            />

            <div className="user-menu" ref={userMenuRef}>
              <button
                type="button"
                className={cx("user-btn", view === "profile" && "active")}
                onClick={() => setUserOpen((value) => !value)}
                aria-expanded={userOpen}
                aria-haspopup="menu"
                aria-label={`Account menu for ${session.username}`}
              >
                <span className="avatar">{initials(session.username)}</span>
                <span className="user-name">{session.username}</span>
                <ChevronDown size={13} />
              </button>
              {userOpen && (
                <div className="dropdown" role="menu">
                  <div style={{ padding: "8px 10px" }}>
                    <div
                      className="mono"
                      style={{ color: "var(--muted)", fontSize: 8.5 }}
                    >
                      Signed in as
                    </div>
                    <div style={{ fontSize: 13, marginTop: 4 }}>{session.username}</div>
                  </div>
                  <div className="dropdown-sep" />
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setUserOpen(false);
                      setView("profile");
                    }}
                  >
                    <User size={14} /> View profile
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setUserOpen(false);
                      setView("reminders");
                    }}
                  >
                    <Bell size={14} /> Reminders
                  </button>
                  <div className="dropdown-sep" />
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setUserOpen(false);
                      onLogout();
                    }}
                  >
                    <Logout size={14} /> Sign out
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      <main className="container app-main">
        <div className="app-header">
          <div>
            <span className="eyebrow">
              {view === "today" && `Today · ${formatLongDate()}`}
              {view === "reminders" && `Nudges · ${formatLongDate()}`}
              {view === "categories" && `Library · ${formatLongDate()}`}
              {view === "archived" && `Archive · ${formatLongDate()}`}
              {view === "profile" && "Account"}
            </span>
            {view === "today" ? (
              <h1>
                {greeting()}, {session.username}
                <span className="dot">.</span>
              </h1>
            ) : (
              <h1>
                {view === "reminders" && "Reminders"}
                {view === "categories" && "Categories"}
                {view === "archived" && "Archive"}
                {view === "profile" && "Profile"}
                <span className="dot">.</span>
              </h1>
            )}
            <p className="app-header-sub">
              {view === "today" &&
                (activeHabits.length === 0
                  ? "Add your first habit and start the compound effect."
                  : `${doneToday} of ${activeHabits.length} done today. ${
                      bestStreak > 0
                        ? `Your best active streak is ${plural(bestStreak, "day")}.`
                        : "Start a streak with one check-in."
                    }`)}
              {view === "reminders" &&
                "Choose when Cadence taps you on the shoulder — and when to stay quiet."}
              {view === "categories" &&
                "Group habits by area of life, then filter the day with one tap."}
              {view === "archived" &&
                "Habits you’ve set aside. Their history stays intact."}
              {view === "profile" &&
                "Your account, preferences, and the numbers behind the streak."}
            </p>
          </div>
          {view !== "profile" && (
            <div className="app-header-actions">
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setModal({ type: "habit", habit: null })}
              >
                <span>New habit</span>
                <span className="btn-arrow">
                  <Plus size={16} />
                </span>
              </button>
            </div>
          )}
        </div>

        {view !== "profile" && view !== "reminders" && (
          <div className="stats">
            <div className="stat">
              <div className="stat-top">
                <div className="stat-value">{activeHabits.length}</div>
                <span className="stat-icon">
                  <Grid size={16} />
                </span>
              </div>
              <div className="stat-label">Active habits</div>
            </div>
            <div className="stat highlight">
              <div className="stat-top">
                <div className="stat-value">{doneToday}</div>
                <span className="stat-icon">
                  <Check size={16} />
                </span>
              </div>
              <div className="stat-label">Done today</div>
            </div>
            <div className="stat stat-streak">
              <div className="stat-top">
                <div className="stat-value">{bestStreak}</div>
                <span className="stat-icon">
                  <Flame size={16} />
                </span>
              </div>
              <div className="stat-label">Best current streak</div>
            </div>
            <div className="stat">
              <div className="stat-top">
                <div className="stat-value">{categories.length}</div>
                <span className="stat-icon">
                  <Grid size={16} />
                </span>
              </div>
              <div className="stat-label">Categories</div>
            </div>
          </div>
        )}

        {loading ? (
          <div className="panel">
            <div className="skeleton" />
            <div className="skeleton" />
            <div className="skeleton" />
            <div className="skeleton" />
          </div>
        ) : error ? (
          <div className="panel">
            <div className="empty">
              <div className="empty-mark">
                <Restore size={20} />
              </div>
              <h3 className="empty-title">Couldn’t load your habits</h3>
              <p className="empty-copy">{error}</p>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => load()}
                style={{ padding: "0 18px" }}
              >
                Try again
              </button>
            </div>
          </div>
        ) : view === "categories" ? (
          <CategoriesView
            categories={categories}
            habits={activeHabits}
            onOpen={(id) => {
              setCategoryFilter(id);
              setView("today");
            }}
            onManage={() => setModal({ type: "categories" })}
          />
        ) : view === "reminders" ? (
          <RemindersView
            habits={activeHabits}
            busyId={busyId}
            onToggle={toggleReminder}
            onEdit={(habit) => setModal({ type: "habit", habit })}
            onCreate={() => setModal({ type: "habit", habit: null })}
          />
        ) : view === "profile" ? (
          <ProfileView
            session={session}
            profile={profile}
            theme={theme}
            onToggleTheme={onToggleTheme}
            pushEnabled={pushEnabled}
            canPush={typeof window !== "undefined" && "Notification" in window}
            onEnablePush={enableDesktopAlerts}
            remindersCount={remindersOn}
            activeCount={activeHabits.length}
            totalCheckIns={totalCheckIns}
            bestStreak={bestStreak}
            longestStreak={longestStreak}
            trackingSince={trackingSince}
            heatLevels={heat.levels}
            heatCounts={heat.counts}
            onManageReminders={() => setView("reminders")}
            onLogout={onLogout}
          />
        ) : (
          <>
            <div className="app-grid">
            <div className="app-stack">
            <div className="panel">
              <div className="panel-head">
                <div className="panel-head-left">
                  <span className="panel-title">
                    {view === "archived" ? "Archived habits" : "Your habits"}
                  </span>
                  <span className="panel-sub">{visibleHabits.length} shown</span>
                </div>
                <div className="panel-tools">
                  {view !== "archived" && (
                    <button
                      type="button"
                      className="btn-plain"
                      onClick={() => setModal({ type: "categories" })}
                      style={{ height: 36, padding: "0 14px", fontSize: 12.5 }}
                    >
                      Categories
                    </button>
                  )}
                  <button
                    type="button"
                    className="icon-btn"
                    onClick={() => load()}
                    aria-label="Refresh habits"
                    title="Refresh"
                  >
                    <Restore size={15} />
                  </button>
                </div>
              </div>

              {view === "today" && categories.length > 0 && (
                <div className="filter-row">
                  <button
                    type="button"
                    className={cx("filter-chip", !categoryFilter && "active")}
                    onClick={() => setCategoryFilter(null)}
                  >
                    All <span className="count">{activeHabits.length}</span>
                  </button>
                  {categories.map((category) => (
                    <button
                      type="button"
                      key={category.id}
                      className={cx(
                        "filter-chip",
                        categoryFilter === category.id && "active"
                      )}
                      onClick={() =>
                        setCategoryFilter(
                          categoryFilter === category.id ? null : category.id
                        )
                      }
                    >
                      {category.name}{" "}
                      <span className="count">
                        {
                          activeHabits.filter(
                            (habit) => habit.categoryId === category.id
                          ).length
                        }
                      </span>
                    </button>
                  ))}
                </div>
              )}

              {visibleHabits.length ? (
                <div className="habit-list">
                  {visibleHabits.map((habit) => (
                    <HabitRow
                      key={habit.id}
                      habit={habit}
                      today={today}
                      dates={completions[habit.id] || []}
                      streak={
                        streaks[habit.id] || { current: 0, longest: 0, total: 0 }
                      }
                      busy={busyId === habit.id}
                      archived={view === "archived"}
                      onToggle={toggleToday}
                      onOpen={(item) => setModal({ type: "detail", habit: item })}
                      onPin={togglePin}
                      onArchive={archiveHabit}
                      onRestore={restoreHabit}
                      onDelete={openDeleteHabit}
                    />
                  ))}
                </div>
              ) : (
                <EmptyState
                  view={view}
                  query={query}
                  categoryFilter={categoryFilter}
                  categories={categories}
                  archivedCount={archivedHabits.length}
                  onClear={() => {
                    setQuery("");
                    setSearchOpen(false);
                  }}
                  onCreate={() => setModal({ type: "habit", habit: null })}
                />
              )}
            </div>

            {view === "today" && (
              <ConsistencyPanel
                habits={activeHabits}
                categories={categories}
                completions={completions}
              />
            )}
            </div>

            <Sidebar
              week={week}
              weekTotal={weekTotal}
              activeHabits={activeHabits}
              completions={completions}
              categories={categories}
              best={best}
              bestStreak={bestStreak}
              onManage={() => setModal({ type: "categories" })}
              onSelectCategory={(id) => {
                setCategoryFilter(id);
                setView("today");
              }}
            />
            </div>
          </>
        )}
      </main>

      {modal?.type === "habit" && (
        <HabitModal
          habit={modal.habit}
          categories={categories}
          onClose={() => setModal(null)}
          onSave={saveHabit}
          busy={saving}
        />
      )}

      {modal?.type === "categories" && (
        <CategoryModal
          categories={categories}
          onClose={() => setModal(null)}
          onCreate={createCategory}
          onRename={renameCategory}
          onDelete={deleteCategory}
          busy={saving}
        />
      )}

      {modal?.type === "detail" && (
        <HabitDetail
          habit={modal.habit}
          dates={completions[modal.habit.id] || []}
          streak={
            streaks[modal.habit.id] || { current: 0, longest: 0, total: 0 }
          }
          doneToday={(completions[modal.habit.id] || []).includes(today)}
          onClose={() => setModal(null)}
          onToggleToday={toggleToday}
          onEdit={(habit) => setModal({ type: "habit", habit })}
          onArchive={archiveHabit}
          onRestore={restoreHabit}
          onDelete={openDeleteHabit}
        />
      )}

      {modal?.type === "confirm" && (
        <Modal onClose={() => setModal(null)} labelledBy="confirm-title">
          <div className="modal-head">
            <div>
              <h3 id="confirm-title">{modal.title}</h3>
            </div>
            <ModalClose onClose={() => setModal(null)} />
          </div>
          <div className="modal-body">
            <p className="confirm-copy">{modal.copy}</p>
          </div>
          <div className="modal-foot">
            <button type="button" className="btn-plain" onClick={() => setModal(null)}>
              Cancel
            </button>
            <button
              type="button"
              className="btn-plain btn-danger"
              onClick={modal.onConfirm}
              style={{ marginLeft: "auto" }}
            >
              {modal.confirmLabel || "Delete"}
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}
