import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { io } from "socket.io-client";
import { useAuth } from "./AuthContext.jsx";
import { getAccessToken } from "../services/tokenStore.js";
import { getUnreadCount } from "../services/message.service.js";

const MessageContext = createContext(null);
const SOCKET_URL = (import.meta.env.VITE_API_URL || "").replace(/\/api\/?$/, "");

export function MessageProvider({ children }) {
  const { isAuthenticated, user } = useAuth();
  const [unread, setUnread] = useState(0);
  const listeners = useRef(new Set());

  const refreshUnread = useCallback(() => {
    getUnreadCount().then(setUnread).catch(() => {});
  }, []);

  // Chat page live message sunne ke liye
  const subscribe = useCallback((fn) => {
    listeners.current.add(fn);
    return () => listeners.current.delete(fn);
  }, []);

  useEffect(() => {
    if (!isAuthenticated) {
      setUnread(0);
      return;
    }
    refreshUnread();

    const socket = io(SOCKET_URL, {
      auth: (cb) => cb({ token: getAccessToken() }),
      transports: ["websocket", "polling"],
    });
    socket.on("message", (payload) => {
      listeners.current.forEach((fn) => fn(payload));
      refreshUnread();
    });
    const poll = setInterval(refreshUnread, 60000);

    return () => {
      clearInterval(poll);
      socket.disconnect();
    };
  }, [isAuthenticated, user?._id, refreshUnread]);

  const value = useMemo(() => ({ unread, refreshUnread, subscribe }), [unread, refreshUnread, subscribe]);
  return <MessageContext.Provider value={value}>{children}</MessageContext.Provider>;
}

export const useMessages = () => {
  const ctx = useContext(MessageContext);
  if (!ctx) throw new Error("useMessages must be used inside MessageProvider");
  return ctx;
};