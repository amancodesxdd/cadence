const configuredBase = import.meta.env.VITE_API_URL;
const browserHost =
  typeof window !== "undefined" ? window.location.hostname : "localhost";
const isLoopback = browserHost === "localhost" || browserHost === "127.0.0.1";

// In development, a phone or another device opens the Vite server over the
// PC's LAN address. "localhost" would then mean that device, so point the API
// at the same host on port 8080 unless VITE_API_URL is set explicitly.
const devFallbackBase =
  import.meta.env.DEV && !isLoopback
    ? `http://${browserHost}:8080`
    : "http://localhost:8080";

// In production, VITE_API_URL is REQUIRED. We never silently fall back to
// localhost because that only exists on the developer's computer.
let API_BASE;
if (configuredBase) {
  API_BASE = configuredBase.replace(/\/$/, "");
} else if (import.meta.env.DEV) {
  API_BASE = devFallbackBase;
} else {
  throw new Error(
    "VITE_API_URL is not set. Configure it to your public backend URL (e.g. https://cadence-api.example.com) before building for production."
  );
}

const TOKEN_KEY = "cadence.token";
const USER_KEY = "cadence.username";

export class ApiError extends Error {
  constructor(message, status = 0) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function getStoredUser() {
  const token = getToken();
  if (!token) return null;
  return { token, username: localStorage.getItem(USER_KEY) || "there" };
}

export function storeSession(token, username) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, username);
}

export function clearSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

async function request(path, { method = "GET", body, auth = true } = {}) {
  const headers = {};
  const token = getToken();

  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (auth && token) headers.Authorization = `Bearer ${token}`;

  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(
      `Can't reach the Cadence API at ${API_BASE}. Check that the backend is running and reachable from this device.`,
      0
    );
  }

  const raw = await response.text();
  let data = null;
  if (raw) {
    try {
      data = JSON.parse(raw);
    } catch {
      data = raw;
    }
  }

  if (!response.ok) {
    if (response.status === 401 && token) {
      window.dispatchEvent(new Event("cadence:unauthorized"));
    }
    const fallback =
      response.status === 401
        ? "Your session has expired. Please sign in again."
        : response.status === 404
          ? "That item could not be found."
          : "Something went wrong. Please try again.";
    const message =
      typeof data === "string" && data.trim() ? data : data?.message || fallback;
    throw new ApiError(message, response.status);
  }

  return data;
}

export const api = {
  register: (username, password) =>
    request("/auth/register", { method: "POST", body: { username, password }, auth: false }),

  login: (username, password) =>
    request("/auth/login", { method: "POST", body: { username, password }, auth: false }),

  habits: () => request("/api/habits"),

  habit: (id) => request(`/api/habits/${id}`),

  createHabit: (payload) => request("/api/habits", { method: "POST", body: payload }),

  updateHabit: (id, payload) => request(`/api/habits/${id}`, { method: "PUT", body: payload }),

  deleteHabit: (id) => request(`/api/habits/${id}`, { method: "DELETE" }),

  pinHabit: (id) => request(`/api/habits/${id}/pin`, { method: "PUT" }),

  unpinHabit: (id) => request(`/api/habits/${id}/unpin`, { method: "PUT" }),

  archiveHabit: (id) => request(`/api/habits/${id}/archive`, { method: "PUT" }),

  restoreHabit: (id) => request(`/api/habits/${id}/restore`, { method: "PUT" }),

  assignCategory: (habitId, categoryId) =>
    request(`/api/habits/${habitId}/category`, {
      method: "PUT",
      body: { categoryId },
    }),

  completions: (habitId) => request(`/api/habits/${habitId}/completions`),

  markComplete: (habitId, completionDate) =>
    request(`/api/habits/${habitId}/completions`, {
      method: "POST",
      body: { completionDate },
    }),

  undoComplete: (habitId, date) =>
    request(`/api/habits/${habitId}/completions/${date}`, { method: "DELETE" }),

  categories: () => request("/api/categories"),

  createCategory: (name) => request("/api/categories", { method: "POST", body: { name } }),

  updateCategory: (id, name) =>
    request(`/api/categories/${id}`, { method: "PUT", body: { name } }),

  deleteCategory: (id) => request(`/api/categories/${id}`, { method: "DELETE" }),

  notifications: () => request("/api/notifications"),

  unreadNotificationCount: () => request("/api/notifications/unread-count"),

  markNotificationRead: (id) =>
    request(`/api/notifications/${id}/read`, { method: "PUT" }),

  markAllNotificationsRead: () =>
    request("/api/notifications/read-all", { method: "PUT" }),

  deleteNotification: (id) =>
    request(`/api/notifications/${id}`, { method: "DELETE" }),

  profile: () => request("/api/profile"),
};
