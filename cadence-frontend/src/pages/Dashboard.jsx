import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { api } from "../api";
import {
  cx,
  computeStreaks,
  dayInitial,
  formatLongDate,
  greeting,
  initials,
  lastNDays,
  plural,
  todayISO,
} from "../utils";
import Logo from "../components/Logo";
import ThemeToggle from "../components/ThemeToggle";
import HabitRow from "../components/HabitRow";
import HabitModal from "../components/HabitModal";
import HabitDetail from "../components/HabitDetail";
import CategoryModal from "../components/CategoryModal";
import Modal, { ModalClose } from "../components/Modal";
import {
  Archive,
  ArrowUpRight,
  Calendar,
  Check,
  ChevronDown,
  Flame,
  Grid,
  Logout,
  Plus,
  Restore,
  Search,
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
  const userMenuRef = useRef(null);

  const today = todayISO();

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

  useEffect(() => {
    if (!userOpen) return undefined;
    const handleClick = (event) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target)) {
        setUserOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [userOpen]);

  const activeHabits = useMemo(() => habits.filter((habit) => !habit.archived), [habits]);
  const archivedHabits = useMemo(() => habits.filter((habit) => habit.archived), [habits]);

  const streaks = useMemo(() => {
    const map = {};
    habits.forEach((habit) => {
      map[habit.id] = computeStreaks(completions[habit.id] || []);
    });
    return map;
  }, [habits, completions]);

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
    const dates = completions[habit.id] || [];
    const done = dates.includes(today);
    setBusyId(habit.id);
    try {
      if (done) {
        await api.undoComplete(habit.id, today);
        setCompletions((current) => ({
          ...current,
          [habit.id]: (current[habit.id] || []).filter((date) => date !== today),
        }));
        toast("Unchecked for today.");
      } else {
        await api.markComplete(habit.id, today);
        setCompletions((current) => ({
          ...current,
          [habit.id]: [...(current[habit.id] || []), today],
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
      let saved;
      if (modal?.type === "habit" && modal.habit) {
        saved = await api.updateHabit(modal.habit.id, {
          name: form.name,
          description: form.description,
        });
      } else {
        saved = await api.createHabit({
          name: form.name,
          description: form.description,
        });
      }

      await api.assignCategory(saved.id, form.categoryId);
      setModal(null);
      toast(modal?.habit ? "Habit updated." : "Habit created.");
      await load(false);
    } catch (err) {
      toast(err.message, "error");
    } finally {
      setSaving(false);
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

            <div className="user-menu" ref={userMenuRef}>
              <button
                type="button"
                className="user-btn"
                onClick={() => setUserOpen((value) => !value)}
                aria-expanded={userOpen}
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
            <span className="eyebrow">Today · {formatLongDate()}</span>
            <h1>
              {greeting()}, {session.username}
              <span className="dot">.</span>
            </h1>
            <p className="app-header-sub">
              {activeHabits.length === 0
                ? "Add your first habit and start the compound effect."
                : `${doneToday} of ${activeHabits.length} done today. ${
                    bestStreak > 0
                      ? `Your best active streak is ${plural(bestStreak, "day")}.`
                      : "Start a streak with one check-in."
                  }`}
            </p>
          </div>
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
        </div>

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
          <div className="stat">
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
        ) : (
          <div className="app-grid">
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
