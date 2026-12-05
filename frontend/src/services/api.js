import axios from "axios";
import { getAccessToken, setAccessToken, clearAccessToken } from "./tokenStore.js";

const baseURL = import.meta.env.VITE_API_URL;

const api = axios.create({
  baseURL,
  timeout: 10000,
  withCredentials: true, // refresh cookie bhejne ke liye
  headers: { "Content-Type": "application/json" },
});

// AuthContext is callback ko set karta hai, taake session khatam hone par user ko logout dikhaye
let onSessionExpired = () => {};
export const setSessionExpiredHandler = (fn) => {
  onSessionExpired = fn;
};

// Har request par token lagao
api.interceptors.request.use((config) => {
  const token = getAccessToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Shared refresh: ek waqt mein sirf EK refresh request
let refreshPromise = null;

export const refreshAccessToken = () => {
  if (!refreshPromise) {
    refreshPromise = axios
      .post(`${baseURL}/auth/refresh`, null, { withCredentials: true, timeout: 10000 })
      .then((res) => {
        const { accessToken, user } = res.data.data;
        setAccessToken(accessToken);
        return { accessToken, user };
      })
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
};

const AUTH_URLS = ["/auth/login", "/auth/register", "/auth/refresh", "/auth/logout"];

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;
    const status = error.response?.status;
    const isAuthCall = AUTH_URLS.some((u) => original?.url?.includes(u));

    // Token expire: ek baar refresh karke wohi request dobara bhejo
    if (status === 401 && original && !original._retry && !isAuthCall) {
      original._retry = true;
      try {
        await refreshAccessToken();
        return api(original);
      } catch {
        clearAccessToken();
        onSessionExpired();
      }
    }

    const message = error.response?.data?.message || error.message || "Something went wrong";
    const err = new Error(message);
    err.status = status;
    err.errors = error.response?.data?.errors || [];
    return Promise.reject(err);
  }
);

export default api;