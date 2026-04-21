import axios from "axios";

const api = axios.create({
  baseURL: "/api",
  withCredentials: true, // sends httpOnly cookies automatically
  headers: { "Content-Type": "application/json" },
});

// ── Request interceptor ────────────────────────────────────────────────────
// Cookies are httpOnly so no token to attach manually —
// withCredentials handles it. This is a good place for
// adding custom headers (e.g. Accept-Language for i18n).
api.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const lang = navigator.language?.startsWith("bn") ? "bn" : "en";
    config.headers["Accept-Language"] = lang;
  }
  return config;
});

// ── Response interceptor ───────────────────────────────────────────────────
// On 401: try to refresh tokens once, then retry the original request.
// On second 401: redirect to login.
let isRefreshing = false;
let failedQueue: Array<{ resolve: () => void; reject: (e: unknown) => void }> = [];

const processQueue = (error: unknown) => {
  failedQueue.forEach((p) => (error ? p.reject(error) : p.resolve()));
  failedQueue = [];
};

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;

    // Only handle 401 and avoid infinite loop
    if (error.response?.status !== 401 || original._retry) {
      return Promise.reject(error);
    }

    // Skip refresh for auth endpoints themselves
    if (original.url?.includes("/auth/")) {
      return Promise.reject(error);
    }

    if (isRefreshing) {
      // Queue requests while refresh is in progress
      return new Promise((resolve, reject) => {
        failedQueue.push({
          resolve: () => resolve(api(original)),
          reject,
        });
      });
    }

    original._retry = true;
    isRefreshing = true;

    try {
      await axios.post("/api/auth/refresh", {}, { withCredentials: true });
      processQueue(null);
      return api(original); // retry original request
    } catch (refreshError) {
      processQueue(refreshError);
      if (typeof window !== "undefined") window.location.href = "/login";
      return Promise.reject(refreshError);
    } finally {
      isRefreshing = false;
    }
  }
);

export default api;
