import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { setSessionExpiredHandler, refreshAccessToken } from "../services/api.js";
import { clearAccessToken } from "../services/tokenStore.js";
import * as authService from "../services/auth.service.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true); // shuru mein pata nahi user logged in hai ya nahi

  // Page khulte hi: refresh cookie se session wapas lao
  useEffect(() => {
    let ignore = false;
    refreshAccessToken()
      .then(({ user }) => !ignore && setUser(user))
      .catch(() => !ignore && setUser(null)) // guest, koi masla nahi
      .finally(() => !ignore && setLoading(false));
    return () => {
      ignore = true;
    };
  }, []);

  // Session beech mein khatam ho jaye to guest bana do
  useEffect(() => {
    setSessionExpiredHandler(() => setUser(null));
  }, []);

  const login = useCallback(async (credentials) => {
    const u = await authService.loginUser(credentials);
    setUser(u);
    return u;
  }, []);

  const register = useCallback(async (payload) => {
    const u = await authService.registerUser(payload);
    setUser(u);
    return u;
  }, []);

  const logout = useCallback(async () => {
    try {
      await authService.logoutUser();
    } catch {
      clearAccessToken();
    }
    setUser(null);
  }, []);

  const logoutAll = useCallback(async () => {
    try {
      await authService.logoutAllDevices();
    } catch {
      clearAccessToken();
    }
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({ user, loading, isAuthenticated: !!user, login, register, logout, logoutAll, setUser }),
    [user, loading, login, register, logout, logoutAll]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
};