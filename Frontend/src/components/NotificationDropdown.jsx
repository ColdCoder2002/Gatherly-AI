import { useNavigate } from "react-router-dom";
import { X } from "lucide-react";
import useNotificationStore from "../store/notificationStore";
import { formatDateTime } from "../utils/format";

function NotificationDropdown({ onClose }) {
  const { notifications, unreadCount, markAsRead, markAllAsRead, remove } = useNotificationStore();
  const navigate = useNavigate();

  const handleOpen = (notification) => {
    markAsRead(notification._id);
    onClose();
    if (notification.link) navigate(notification.link);
  };

  return (
    <section aria-label="Notifications" className="fixed inset-x-4 top-16 z-30 rounded-xl border border-line bg-surface sm:absolute sm:inset-x-auto sm:top-12 sm:right-0 sm:w-96">
      <div className="flex min-h-12 items-center justify-between gap-3 border-b border-line px-4 py-2">
        <h2 className="text-lg">Notifications</h2>
        {unreadCount > 0 && <button className="min-h-11 text-sm font-semibold text-brand hover:underline" onClick={markAllAsRead}>Mark all as read</button>}
      </div>

      {notifications.length === 0 && <p className="p-6 text-center text-muted">You are all caught up.</p>}
      <ul className="max-h-96 divide-y divide-line overflow-y-auto">
        {notifications.map((item) => (
          <li key={item._id} className={`flex items-start ${item.isRead ? "" : "bg-brand-soft"}`}>
            <button className="min-w-0 flex-1 px-4 py-3 text-left hover:underline" onClick={() => handleOpen(item)}>
              <span className="block font-semibold">{item.title}{!item.isRead && <span className="sr-only"> (unread)</span>}</span>
              <span className="block text-sm break-words">{item.message}</span>
              <span className="block text-sm text-muted">{formatDateTime(item.createdAt)}</span>
            </button>
            <button className="flex size-11 shrink-0 items-center justify-center text-muted hover:text-danger" onClick={() => remove(item._id)} aria-label={`Delete notification: ${item.title}`}>
              <X size={16} />
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default NotificationDropdown;
