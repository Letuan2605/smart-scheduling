import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Bell, BellRing, LoaderCircle } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { getNotifications } from "../services/notificationService";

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

  const toggleNotifications = async () => {
    const shouldOpen = !open;
    setOpen(shouldOpen);
    if (!shouldOpen) return;

    setLoading(true);
    setError("");
    try {
      const result = await getNotifications({ limit: 10 }, user);
      setNotifications(notificationList(result));
    } catch (requestError) {
      setError(requestError?.response?.data?.message || "Không tải được thông báo.");
    } finally {
      setLoading(false);
    }
  };

  const openNotification = (notification) => {
    setOpen(false);
    if (notification.target_url || notification.targetUrl) {
      navigate(notification.target_url || notification.targetUrl);
      return;
    }

    const notificationType = String(notification.type ?? notification.event ?? "").toLowerCase();
    const weekStart = notification.week_start ?? notification.weekStart ?? notification.published_week;
    if (notificationType.includes("schedule") && weekStart) {
      navigate(`/employees/schedule?week=${encodeURIComponent(weekStart)}`);
    }
  };

  const hasUnread = notifications.some((notification) => !notification.read && !notification.read_at);

  return (
    <div className="relative">
      <button
        type="button"
        title="Thông báo"
        aria-label="Mở thông báo"
        aria-expanded={open}
        onClick={toggleNotifications}
        className="relative grid h-10 w-10 place-items-center rounded-full border border-slate-200 bg-white text-slate-600 hover:bg-slate-100"
      >
        {hasUnread ? <BellRing className="h-5 w-5" /> : <Bell className="h-5 w-5" />}
        {hasUnread && <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-red-500 ring-2 ring-white" />}
      </button>

      {open && (
        <div className="absolute right-0 top-12 z-50 w-[min(22rem,calc(100vw-2rem))] overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl">
          <div className="border-b border-slate-100 px-4 py-3">
            <h2 className="text-sm font-semibold text-slate-900">Thông báo</h2>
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
            <div className="max-h-80 overflow-y-auto">
              {notifications.map((notification, index) => (
                <button
                  key={notification.id ?? index}
                  type="button"
                  onClick={() => openNotification(notification)}
                  className="block w-full border-b border-slate-100 px-4 py-3 text-left last:border-b-0 hover:bg-slate-50"
                >
                  <span className="flex items-start gap-2">
                    {!notification.read && !notification.read_at && <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-blue-600" />}
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-medium text-slate-800">{notification.title ?? "Thông báo"}</span>
                      <span className="mt-1 block text-xs leading-5 text-slate-500">{notification.message ?? notification.body ?? ""}</span>
                    </span>
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
