import { useEffect, useState } from "react";
import Logo from "../components/Logo";
import ThemeToggle from "../components/ThemeToggle";
import { ArrowUpRight, Check, Eye, EyeOff } from "../components/Icons";

const MINI_HEAT = [
  1, 0, 1, 1, 0, 1, 1, 0, 1, 0, 1, 1, 1, 1, 0, 1, 1, 0, 1, 1, 1, 1, 1, 0, 1, 1, 1,
  1, 0, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1,
];

export default function Auth({
  mode,
  theme,
  onToggleTheme,
  onSubmit,
  onModeChange,
  onBack,
  busy,
  error,
}) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const isRegister = mode === "register";

  useEffect(() => {
    setPassword("");
    setShowPassword(false);
  }, [mode]);

  const submit = (event) => {
    event.preventDefault();
    onSubmit(username, password);
  };

  return (
    <section className="auth">
      <aside className="auth-aside">
        <div className="auth-aside-top">
          <Logo onClick={onBack} />
          <ThemeToggle theme={theme} onToggle={onToggleTheme} compact />
        </div>

        <div className="auth-aside-main">
          <span className="eyebrow" style={{ color: "var(--aside-muted)" }}>
            {isRegister ? "New account" : "Welcome back"}
          </span>
          <h2 className="auth-aside-title" style={{ marginTop: 22 }}>
            {isRegister ? (
              <>
                Start small.
                <br />
                Stay long<span className="dot">.</span>
              </>
            ) : (
              <>
                Pick up
                <br />
                the thread<span className="dot">.</span>
              </>
            )}
          </h2>
          <p className="auth-aside-copy">
            {isRegister
              ? "One habit, checked in daily, is worth more than a dozen you keep meaning to start. This is where that one begins."
              : "Your list, your streaks and twelve weeks of history are exactly where you left them. Sign in and keep the run alive."}
          </p>
        </div>

        <div className="auth-aside-foot">
          <span className="mini-heat" aria-hidden="true">
            {MINI_HEAT.map((on, index) => (
              <span key={index} className={on ? "on" : ""} />
            ))}
          </span>
          <span>
            {isRegister ? "42,000+ check-ins logged" : "A quiet place to be consistent"}
          </span>
        </div>
      </aside>

      <main className="auth-main">
        <div className="auth-card">
          <button type="button" className="auth-back" onClick={onBack}>
            <span aria-hidden="true">←</span> Back to home
          </button>

          <h1 className="auth-title">
            {isRegister ? "Create your account" : "Sign in to Cadence"}
          </h1>
          <p className="auth-sub">
            {isRegister
              ? "It takes about twenty seconds. No email required."
              : "Use the username and password you signed up with."}
          </p>

          <div className="auth-tabs" role="tablist" aria-label="Authentication">
            <button
              type="button"
              role="tab"
              aria-selected={!isRegister}
              className={`auth-tab ${!isRegister ? "active" : ""}`}
              onClick={() => onModeChange("login")}
            >
              Sign in
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={isRegister}
              className={`auth-tab ${isRegister ? "active" : ""}`}
              onClick={() => onModeChange("register")}
            >
              Create account
            </button>
          </div>

          {error && <div className="auth-error">{error}</div>}

          <form onSubmit={submit} noValidate>
            <div className="field">
              <label htmlFor="auth-username">Username</label>
              <input
                id="auth-username"
                className="input"
                name="username"
                autoComplete="username"
                autoCapitalize="none"
                spellCheck={false}
                placeholder="e.g. aman"
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                maxLength={40}
                autoFocus
                required
              />
            </div>

            <div className="field">
              <label htmlFor="auth-password">Password</label>
              <div className="input-wrap">
                <input
                  id="auth-password"
                  className="input"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete={isRegister ? "new-password" : "current-password"}
                  placeholder={isRegister ? "At least 6 characters" : "Your password"}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  minLength={6}
                  required
                />
                <button
                  type="button"
                  className="input-action"
                  onClick={() => setShowPassword((value) => !value)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {isRegister && (
                <p className="auth-hint">
                  Six characters minimum. Something you’ll actually remember.
                </p>
              )}
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-block auth-submit"
              disabled={busy}
            >
              <span>
                {busy
                  ? isRegister
                    ? "Creating your account…"
                    : "Signing you in…"
                  : isRegister
                    ? "Create account"
                    : "Sign in"}
              </span>
              <span className="btn-arrow">
                {busy ? <Check size={15} /> : <ArrowUpRight size={16} />}
              </span>
            </button>
          </form>

          <p className="auth-switch">
            {isRegister ? "Already have an account?" : "New to Cadence?"}{" "}
            <button
              type="button"
              onClick={() => onModeChange(isRegister ? "login" : "register")}
            >
              {isRegister ? "Sign in" : "Create one"}
            </button>
          </p>

          <p className="auth-legal">
            Your habits stay yours. No selling data, no ad tracking, no “engagement”
            emails.
          </p>
        </div>
      </main>
    </section>
  );
}
