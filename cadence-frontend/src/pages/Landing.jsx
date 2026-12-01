import { useEffect, useState } from "react";
import Logo from "../components/Logo";
import ThemeToggle from "../components/ThemeToggle";
import { ArrowUpRight, Check, Flame, Plus } from "../components/Icons";
import { buildHeatmap } from "../utils";

const PREVIEW_HABITS = [
  { name: "Read 10 pages", meta: "Learning · 14 day streak", done: true },
  { name: "Morning walk", meta: "Health · 9 day streak", done: true },
  { name: "No phone before 9", meta: "Mind · 3 day streak", done: false },
  { name: "Write one line", meta: "Craft · 21 day streak", done: false },
];

function Preview() {
  const columns = buildHeatmap(14);
  const filled = new Set();

  columns.forEach((column, weekIndex) => {
    column.forEach((cell, dayIndex) => {
      if (cell.future) return;
      const score = (weekIndex * 3 + dayIndex * 5) % 11;
      if (score > 3) filled.add(cell.date);
    });
  });

  return (
    <div className="preview-wrap">
      <div className="preview">
        <div className="preview-inner">
          <div className="preview-top">
            <div className="preview-brand">
              <span className="logo-mark" aria-hidden="true" />
              cadence<span className="dot">.</span>
            </div>
            <div className="preview-top-meta">
              <span className="tag">Tuesday · 08:41</span>
              <span>Today</span>
            </div>
          </div>

          <div className="preview-body">
            <div className="preview-panel">
              <div className="preview-panel-title">
                <span>Your habits</span>
                <span>4 shown</span>
              </div>
              {PREVIEW_HABITS.map((habit) => (
                <div
                  className={`preview-habit ${habit.done ? "done" : ""}`}
                  key={habit.name}
                >
                  <span className="preview-check">
                    <Check size={12} strokeWidth={2.6} />
                  </span>
                  <div>
                    <div className="preview-habit-name">{habit.name}</div>
                    <div className="preview-habit-sub">{habit.meta}</div>
                  </div>
                  <span className="preview-streak">
                    <Flame size={10} />
                    {habit.meta.match(/(\d+) day/)?.[1]}d
                  </span>
                </div>
              ))}
            </div>

            <div className="preview-panel">
              <div className="preview-panel-title">
                <span>Consistency</span>
                <span>14 weeks</span>
              </div>
              <div className="preview-heat" aria-hidden="true">
                {columns.flat().map((cell) => (
                  <span
                    key={cell.date}
                    className={[
                      filled.has(cell.date) ? "on" : "",
                      cell.future ? "soft" : "",
                      cell.date === new Date().toISOString().slice(0, 10) ? "today" : "",
                    ]
                      .filter(Boolean)
                      .join(" ")}
                  />
                ))}
              </div>

              <div style={{ marginTop: 22 }}>
                <div className="preview-stat-row">
                  <span className="preview-stat-value">21</span>
                  <span className="preview-stat-label">Current streak</span>
                </div>
                <div className="preview-stat-row">
                  <span className="preview-stat-value">96%</span>
                  <span className="preview-stat-label">This month</span>
                </div>
                <div className="preview-stat-row">
                  <span className="preview-stat-value">312</span>
                  <span className="preview-stat-label">Total check-ins</span>
                </div>
              </div>
            </div>
          </div>

          <div className="preview-foot">
            <span>3 of 4 complete</span>
            <span>Keep the streak alive</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Landing({
  session,
  theme,
  onToggleTheme,
  onSignIn,
  onSignUp,
  onOpenApp,
}) {
  const [scrolled, setScrolled] = useState(false);

  const jumpTo = (id) => (event) => {
    event.preventDefault();
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div className="landing">
      <header className={`site-nav ${scrolled ? "scrolled" : ""}`}>
        <div className="container site-nav-inner">
          <Logo onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} />

          <nav className="site-nav-links" aria-label="Sections">
            <a className="site-nav-link" href="#features" onClick={jumpTo("features")}>
              Features
            </a>
            <a className="site-nav-link" href="#how" onClick={jumpTo("how")}>
              Method
            </a>
            <a className="site-nav-link" href="#journal" onClick={jumpTo("journal")}>
              Journal
            </a>
          </nav>

          <div className="site-nav-actions">
            <ThemeToggle theme={theme} onToggle={onToggleTheme} />
            {session ? (
              <button type="button" className="btn btn-primary btn-sm" onClick={onOpenApp}>
                <span>Open app</span>
                <span className="btn-arrow">
                  <ArrowUpRight size={15} />
                </span>
              </button>
            ) : (
              <>
                <button type="button" className="btn btn-ghost btn-sm" onClick={onSignIn}>
                  Sign in
                </button>
                <button type="button" className="btn btn-primary btn-sm" onClick={onSignUp}>
                  <span>Start free</span>
                  <span className="btn-arrow">
                    <ArrowUpRight size={15} />
                  </span>
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      <main>
        <section className="hero">
          <div className="container hero-inner">
            <span className="eyebrow hero-eyebrow">Habit tracking, without the noise</span>

            <h1 className="display hero-title">
              <span className="line">Small habits.</span>
              <span className="line">Compounding</span>
              <span className="line">
                results<span className="dot">.</span>
              </span>
            </h1>

            <p className="hero-sub">
              Cadence is a quiet place to build the rituals that carry you. Check in
              once a day, watch the pattern form, and let the streak do the
              convincing.
            </p>

            <div className="hero-actions">
              <button type="button" className="btn btn-primary" onClick={onSignUp}>
                <span>Start your first habit</span>
                <span className="btn-arrow">
                  <ArrowUpRight size={16} />
                </span>
              </button>
              <a className="btn btn-ghost" href="#features" onClick={jumpTo("features")}>
                <span>See what’s inside</span>
                <span className="btn-arrow">
                  <ArrowUpRight size={16} />
                </span>
              </a>
            </div>

            <div className="hero-meta">
              <span>Free to start</span>
              <span>No ads, ever</span>
              <span>Private by default</span>
            </div>

            <Preview />
          </div>
        </section>

        <section className="band">
          <div className="container band-grid">
            <div className="band-item">
              <div className="band-value">01</div>
              <div className="band-label">Tap to check in</div>
            </div>
            <div className="band-item">
              <div className="band-value">12 wk</div>
              <div className="band-label">History at a glance</div>
            </div>
            <div className="band-item">
              <div className="band-value">100%</div>
              <div className="band-label">Yours to export</div>
            </div>
            <div className="band-item">
              <div className="band-value">0</div>
              <div className="band-label">Guilt trips</div>
            </div>
          </div>
        </section>

        <section className="sheet" id="features">
          <div className="container">
            <div className="sheet-head reveal">
              <div>
                <span className="eyebrow">The toolkit</span>
                <h2 className="display-sm" style={{ marginTop: 22 }}>
                  Everything a habit needs. Nothing it doesn’t.
                </h2>
              </div>
              <p>
                Most trackers bury you in charts and badges. Cadence gives you the
                four things that actually move behaviour: a clear list, a fast
                check-in, an honest streak, and a record worth keeping.
              </p>
            </div>

            <div className="feature-list">
              {[
                {
                  title: "One tap, done",
                  body:
                    "A single circle per habit. Tap it and today is logged. Tap again to undo. No forms, no friction, no negotiating with yourself at 11pm.",
                },
                {
                  title: "Streaks with a memory",
                  body:
                    "Current and best streaks are calculated from your real history, not a badge you can cheat. Miss a day and it resets — that honesty is the point.",
                },
                {
                  title: "A heatmap that shows the work",
                  body:
                    "Twelve weeks of check-ins rendered as a grid. The good weeks look dense. The gaps are visible. Progress becomes something you can see.",
                },
                {
                  title: "Categories that stay tidy",
                  body:
                    "Group habits into Health, Craft, Mind, or whatever fits your life. Filter the list, rename a group, delete it without losing a single check-in.",
                },
                {
                  title: "Archive, never lose",
                  body:
                    "Retired a habit? Archive it. The history stays intact and one tap brings it back when the season changes.",
                },
              ].map((feature, index) => (
                <div className="feature-row reveal" key={feature.title}>
                  <span className="feature-index">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <h3 className="feature-title">{feature.title}</h3>
                  <p className="feature-desc">{feature.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="container" id="how" style={{ paddingTop: 100 }}>
          <div className="sheet-head reveal">
            <div>
              <span className="eyebrow">The method</span>
              <h2 className="display-sm" style={{ marginTop: 22 }}>
                Three steps. Then repeat.
              </h2>
            </div>
            <p>
              Cadence is built around a loop so small you can run it on your worst
              day. That is the only loop worth designing.
            </p>
          </div>

          <div className="steps reveal">
            <div className="step">
              <span className="step-num">01</span>
              <h3 className="step-title">Capture it</h3>
              <p className="step-desc">
                Name the habit and write one line about why it matters. Small enough
                to do on a bad day, specific enough to know when it’s done.
              </p>
            </div>
            <div className="step">
              <span className="step-num">02</span>
              <h3 className="step-title">Check in</h3>
              <p className="step-desc">
                One tap when it’s done. The streak, the heatmap and the weekly bars
                update instantly, so the feedback arrives while the effort is still
                warm.
              </p>
            </div>
            <div className="step">
              <span className="step-num">03</span>
              <h3 className="step-title">Compound</h3>
              <p className="step-desc">
                Review the pattern at the end of the week. Keep what works, archive
                what doesn’t, add one thing next month. Slow, deliberate, cumulative.
              </p>
            </div>
          </div>
        </section>

        <section className="container quote-section" id="journal">
          <div className="quote-grid reveal">
            <span className="quote-mark">Note 004</span>
            <div>
              <p className="quote-text">
                “You do not rise to the level of your goals. You fall to the level of
                your systems<span className="dot">.</span>”
              </p>
              <div className="quote-by">James Clear · Atomic Habits</div>
            </div>
          </div>
        </section>

        <section className="cta" id="start">
          <div className="container">
            <span className="eyebrow" style={{ justifyContent: "center" }}>
              Begin where you are
            </span>
            <h2 className="display-sm">
              The first check-in is the whole trick<span className="dot">.</span>
            </h2>
            <p>
              Create an account, add one habit, and mark it done today. Everything
              after that is just repetition.
            </p>
            <div className="hero-actions">
              <button type="button" className="btn btn-primary" onClick={onSignUp}>
                <span>Create your account</span>
                <span className="btn-arrow">
                  <Plus size={16} />
                </span>
              </button>
              <button type="button" className="btn btn-ghost" onClick={onSignIn}>
                <span>I already have one</span>
                <span className="btn-arrow">
                  <ArrowUpRight size={16} />
                </span>
              </button>
            </div>
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="container">
          <div className="footer-top">
            <div className="footer-brand">
              <Logo onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} />
              <p>
                A small, deliberate habit tracker. Built for the days you don’t feel
                like it.
              </p>
            </div>

            <div className="footer-col">
              <h4>Product</h4>
              <ul>
                <li>
                  <a href="#features" onClick={jumpTo("features")}>
                    Features
                  </a>
                </li>
                <li>
                  <a href="#how" onClick={jumpTo("how")}>
                    How it works
                  </a>
                </li>
                <li>
                  <button type="button" onClick={onSignUp}>
                    Create account
                  </button>
                </li>
              </ul>
            </div>

            <div className="footer-col">
              <h4>Account</h4>
              <ul>
                <li>
                  <button type="button" onClick={onSignIn}>
                    Sign in
                  </button>
                </li>
                <li>
                  <button type="button" onClick={session ? onOpenApp : onSignUp}>
                    {session ? "Open app" : "Get started"}
                  </button>
                </li>
              </ul>
            </div>

            <div className="footer-col">
              <h4>Elsewhere</h4>
              <ul>
                <li>
                  <a
                    href="https://github.com/amancodesxdd/cadence"
                    target="_blank"
                    rel="noreferrer"
                  >
                    GitHub
                  </a>
                </li>
                <li>
                  <a href="mailto:hello@cadence.app">hello@cadence.app</a>
                </li>
              </ul>
            </div>
          </div>

          <div className="footer-bottom">
            <span className="status">All systems online</span>
            <span>Cadence · v0.1.0</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
