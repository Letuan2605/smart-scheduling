import { useState, useCallback, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import { Bell, BellRing, LoaderCircle, X } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { getNotifications, markAsRead } from "../services/notificationService";
import { useLiveData } from "../hooks/useLiveData";
import { Z_INDEX } from "../shared/layoutTokens";

function notificationList(payload) {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.notifications)) return payload.notifications;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.data?.notifications)) return payload.data.notifications;
  if (Array.isArray(payload?.data?.data)) return payload.data.data;
  if (Array.isArray(payload?.items)) return payload.items;
  return [];
}

export default function NotificationBell() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const buttonRef = useRef(null);
  const dropdownRef = useRef(null);
  const [coords, setCoords] = useState({ top: 0, right: 0, width: 352 });

  const loadNotifications = useCallback(async () => {
    if (!user) return;
    try {
      const result = await getNotifications({ limit: 15 });
      setNotifications(notificationList(result));
    } catch {
      /* ignore background error */
    }
  }, [user]);

  useEffect(() => {
    loadNotifications();
  }, [loadNotifications]);

  // Đồng bộ thông báo thời gian thực khi có sự kiện ở tab khác hoặc cùng tab
  useLiveData(() => {
    loadNotifications();
  }, [loadNotifications]);

  const updateCoords = useCallback(() => {
    if (!buttonRef.current) return;
    const rect = buttonRef.current.getBoundingClientRect();
    const dropdownWidth = Math.min(352, window.innerWidth - 32);
    const right = Math.max(16, window.innerWidth - rect.right);
    setCoords({
      top: rect.bottom + 8,
      right,
      width: dropdownWidth,
    });
  }, []);

  useEffect(() => {
    if (!open) return;
    updateCoords();
    const handleScrollOrResize = () => updateCoords();
    const handleMouseDown = (e) => {
      if (
        buttonRef.current?.contains(e.target) ||
        dropdownRef.current?.contains(e.target)
      ) {
        return;
      }
      setOpen(false);
    };
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setOpen(false);
      }
    };

    window.addEventListener("scroll", handleScrollOrResize, true);
    window.addEventListener("resize", handleScrollOrResize);
    document.addEventListener("mousedown", handleMouseDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("scroll", handleScrollOrResize, true);
      window.removeEventListener("resize", handleScrollOrResize);
      document.removeEventListener("mousedown", handleMouseDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, updateCoords]);

  const toggleNotifications = async () => {
    const shouldOpen = !open;
    setOpen(shouldOpen);
    if (!shouldOpen) return;

    setLoading(true);
    setError("");
    try {
      const result = await getNotifications({ limit: 15 });
      setNotifications(notificationList(result));
    } catch (requestError) {
      setError(requestError?.response?.data?.message || "Không tải được thông báo.");
    } finally {
      setLoading(false);
    }
  };

  const openNotification = async (notification) => {
    setOpen(false);

    // Đánh dấu đã đọc
    if (!notification.isRead && !notification.read && !notification.read_at) {
      try {
        await markAsRead(notification.id);
        loadNotifications();
      } catch {
        /* ignore */
      }
    }

    const targetUrl = notification.link || notification.target_url || notification.targetUrl;
    if (targetUrl) {
      navigate(targetUrl);
      return;
    }

    const notificationType = String(notification.type ?? notification.event ?? "").toLowerCase();
    const weekStart = notification.week_start ?? notification.weekStart ?? notification.published_week;
    if (notificationType.includes("schedule") && weekStart) {
      navigate(`/employees/schedule?week=${encodeURIComponent(weekStart)}`);
    }
  };

  const hasUnread = notifications.some((n) => !n.isRead && !n.read && !n.read_at);

  return (
    <div className="relative">
      <button
        ref={buttonRef}
        type="button"
        title="Thông báo"
        aria-label="Mở thông báo"
        aria-expanded={open}
        onClick={toggleNotifications}
        className="relative grid h-10 w-10 place-items-center rounded-full border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 transition-colors shadow-2xs"
      >
        {hasUnread ? <BellRing className="h-5 w-5" /> : <Bell className="h-5 w-5" />}
        {hasUnread && <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-red-500 ring-2 ring-white" />}
      </button>

      {open && typeof document !== "undefined" && createPortal(
        <div
          ref={dropdownRef}
          role="region"
          aria-label="Bảng thông báo"
          style={{
            position: "fixed",
            top: coords.top,
            right: coords.right,
            width: coords.width,
            zIndex: Z_INDEX.popup,
          }}
          className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-2xl animate-in fade-in-50 zoom-in-95 duration-150"
        >
          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3 bg-slate-50/70">
            <h2 className="text-[14px] font-semibold text-slate-900">Thông báo</h2>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="text-slate-400 hover:text-slate-600 rounded-lg p-1 hover:bg-slate-100 transition-colors"
              aria-label="Đóng bảng thông báo"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          {loading ? (
            <div className="flex items-center justify-center gap-2 px-4 py-8 text-sm text-slate-500">
              <LoaderCircle className="h-4 w-4 animate-spin" /> Đang tải...
            </div>
          ) : error ? (
            <p className="px-4 py-6 text-sm text-red-600">{error}</p>
          ) : notifications.length === 0 ? (
            <div className="flex flex-col items-center px-4 py-7 text-center text-slate-500">
              <Bell className="h-6 w-6 text-slate-300" />
              <p className="mt-2 text-sm">Bạn chưa có thông báo mới.</p>
            </div>
          ) : (
            <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
              {notifications.map((notification, index) => {
                const unread = !notification.isRead && !notification.read && !notification.read_at;
                return (
                  <button
                    key={notification.id ?? index}
                    type="button"
                    onClick={() => openNotification(notification)}
                    className="block w-full px-4 py-3 text-left hover:bg-slate-50/80 transition-colors"
                  >
                    <span className="flex items-start gap-2">
                      {unread && <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-blue-600" />}
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-medium text-slate-800">{notification.title ?? "Thông báo"}</span>
                        <span className="mt-1 block text-xs leading-5 text-slate-500">{notification.message ?? notification.body ?? ""}</span>
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>,
        document.body
      )}
    </div>
  );
}
