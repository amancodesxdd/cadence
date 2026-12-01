import { useCallback, useEffect, useRef, useState } from "react";
import { api, clearSession, getStoredUser, storeSession } from "./api";
import Landing from "./pages/Landing";
import Auth from "./pages/Auth";
import Dashboard from "./pages/Dashboard";
import Toasts from "./components/Toasts";

const THEME_KEY = "cadence.theme";

function readRoute() {
  const hash = window.location.hash.replace(/^#/, "");
  if (!hash || hash === "/") return "/";
  return hash;
}

function go(path) {
  if (window.location.hash === `#${path}`) return;
  window.location.hash = path;
}

export default function App() {
  const [route, setRoute] = useState(readRoute);
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem(THEME_KEY) || "dark";
    } catch {
      return "dark";
    }
  });
  const [session, setSession] = useState(() => getStoredUser());
  const [toasts, setToasts] = useState([]);
  const [authMode, setAuthMode] = useState("login");
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState("");
  const toastId = useRef(0);

  const toast = useCallback((message, type = "normal") => {
    toastId.current += 1;
    const id = toastId.current;
    setToasts((current) => [...current, { id, message, type }]);
    window.setTimeout(() => {
      setToasts((current) => current.filter((item) => item.id !== id));
    }, 4200);
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      /* storage can be unavailable in private windows */
    }
  }, [theme]);

  useEffect(() => {
    const onHashChange = () => {
      const next = readRoute();
      setRoute(next);
      if (next === "/" || next === "/app" || next === "/login" || next === "/signup") {
        window.scrollTo({ top: 0 });
      }
    };
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  useEffect(() => {
    if (route === "/signup") setAuthMode("register");
    if (route === "/login") setAuthMode("login");
  }, [route]);

  useEffect(() => {
    const onUnauthorized = () => {
      clearSession();
      setSession(null);
      setRoute("/login");
      go("/login");
      setAuthError("Your session expired. Sign in to pick up where you left off.");
    };
    window.addEventListener("cadence:unauthorized", onUnauthorized);
    return () => window.removeEventListener("cadence:unauthorized", onUnauthorized);
  }, []);

  useEffect(() => {
    document.title =
      route === "/app"
        ? "Cadence — Today"
        : route === "/login" || route === "/signup"
          ? "Cadence — Sign in"
          : "Cadence — Small habits, compounded";
  }, [route]);

  const toggleTheme = useCallback(() => {
    setTheme((current) => (current === "dark" ? "light" : "dark"));
  }, []);

  const signIn = useCallback((token, username) => {
    storeSession(token, username);
    setSession({ token, username });
    setAuthError("");
    setRoute("/app");
    go("/app");
    toast(`Welcome back, ${username}.`);
  }, [toast]);

  const signOut = useCallback(() => {
    clearSession();
    setSession(null);
    setRoute("/");
    go("/");
    toast("Signed out. See you tomorrow.");
  }, [toast]);

  const submitAuth = useCallback(
    async (username, password) => {
      const clean = username.trim();
      if (!clean) {
        setAuthError("Choose a username first.");
        return;
      }
      if (password.length < 6) {
        setAuthError("Passwords need at least six characters.");
        return;
      }

      setAuthBusy(true);
      setAuthError("");
      try {
        if (authMode === "register") {
          await api.register(clean, password);
          const data = await api.login(clean, password);
          signIn(data.token, data.username || clean);
        } else {
          const data = await api.login(clean, password);
          signIn(data.token, data.username || clean);
        }
      } catch (err) {
        setAuthError(err?.message || "Something went wrong. Try again.");
      } finally {
        setAuthBusy(false);
      }
    },
    [authMode, signIn]
  );

  const openAuth = useCallback((mode) => {
    setAuthMode(mode);
    setAuthError("");
    go(mode === "register" ? "/signup" : "/login");
  }, []);

  let screen;

  if (route === "/app") {
    screen = session ? (
      <Dashboard
        session={session}
        theme={theme}
        onToggleTheme={toggleTheme}
        onLogout={signOut}
        toast={toast}
      />
    ) : (
      <Auth
        mode="login"
        theme={theme}
        onToggleTheme={toggleTheme}
        onSubmit={submitAuth}
        onModeChange={openAuth}
        onBack={() => go("/")}
        busy={authBusy}
        error={authError}
      />
    );
  } else if (route === "/login" || route === "/signup") {
    screen = session ? (
      <Dashboard
        session={session}
        theme={theme}
        onToggleTheme={toggleTheme}
        onLogout={signOut}
        toast={toast}
      />
    ) : (
      <Auth
        mode={authMode}
        theme={theme}
        onToggleTheme={toggleTheme}
        onSubmit={submitAuth}
        onModeChange={openAuth}
        onBack={() => go("/")}
        busy={authBusy}
        error={authError}
      />
    );
  } else {
    screen = (
      <Landing
        session={session}
        theme={theme}
        onToggleTheme={toggleTheme}
        onSignIn={() => openAuth("login")}
        onSignUp={() => openAuth("register")}
        onOpenApp={() => go("/app")}
      />
    );
  }

  return (
    <>
      {screen}
      <Toasts toasts={toasts} />
    </>
  );
}
