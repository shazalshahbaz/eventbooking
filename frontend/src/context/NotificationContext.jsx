import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { useToast } from "./ToastContext.jsx";import { io } from "socket.io-client";
import { useAuth } from "./AuthContext.jsx";
import { getAccessToken } from "../services/tokenStore.js";
import {
  getNotifications,
  markNotificationRead,
  markAllNotificationsRead,
} from "../services/notification.service.js";

const NotificationContext = createContext(null);
const SOCKET_URL = (import.meta.env.VITE_API_URL || "").replace(/\/api\/?$/, "");

export function NotificationProvider({ children }) {
  const { isAuthenticated, user } = useAuth();
  const [items, setItems] = useState([]);
  const [unread, setUnread] = useState(0);
    const toast = useToast();
  const toastRef = useRef(toast);
  toastRef.current = toast; // taake toast badalne par socket dobara connect na ho

  const refresh = useCallback(() => {
    getNotifications()
      .then((data) => {
        setItems(data.notifications);
        setUnread(data.unread);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    // User badle ya logout ho to purana data saaf
    setItems([]);
    setUnread(0);
    if (!isAuthenticated) return;

    refresh();
    const socket = io(SOCKET_URL, {
      auth: (cb) => cb({ token: getAccessToken() }),
      transports: ["websocket", "polling"],
    });
    socket.on("connect", refresh);
        socket.on("notification", (n) => {
      toastRef.current.info(n.title);
      refresh();
    });
    const poll = setInterval(refresh, 60000);

    return () => {
      clearInterval(poll);
      socket.disconnect();
    };
  }, [isAuthenticated, user?._id, refresh]);

  const markRead = useCallback(
    (id) => markNotificationRead(id).then(refresh).catch(() => {}),
    [refresh]
  );
  const markAll = useCallback(
    () => markAllNotificationsRead().then(refresh).catch(() => {}),
    [refresh]
  );

  const value = useMemo(
    () => ({ items, unread, markRead, markAll }),
    [items, unread, markRead, markAll]
  );
  return <NotificationContext.Provider value={value}>{children}</NotificationContext.Provider>;
}

export const useNotifications = () => {
  const ctx = useContext(NotificationContext);
  if (!ctx) throw new Error("useNotifications must be used inside NotificationProvider");
  return ctx;
};