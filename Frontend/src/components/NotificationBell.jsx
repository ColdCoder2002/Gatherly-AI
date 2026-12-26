import { useEffect, useRef, useState } from "react";
import { Bell } from "lucide-react";
import NotificationDropdown from "./NotificationDropdown";
import useSocket, { isRealtimeEnabled } from "../hooks/useSocket";
import useNotificationStore from "../store/notificationStore";

const POLL_INTERVAL = 60 * 1000;

function NotificationBell() {
  const { unreadCount, load, add } = useNotificationStore();
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);

  useSocket({ notification: add });

  useEffect(() => {
    const refresh = () => load().catch(() => {});
    refresh();
    if (isRealtimeEnabled) return;

    const timer = setInterval(refresh, POLL_INTERVAL);
    return () => clearInterval(timer);
  }, [load]);

  // Close on a click outside or on Escape.
  useEffect(() => {
    if (!isOpen) return;
    const handleClick = (event) => !containerRef.current.contains(event.target) && setIsOpen(false);
    const handleKey = (event) => event.key === "Escape" && setIsOpen(false);

    document.addEventListener("mousedown", handleClick);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleClick);
      document.removeEventListener("keydown", handleKey);
    };
  }, [isOpen]);

  return (
    <div ref={containerRef} className="relative">
      <button
        className="btn btn-quiet relative px-3"
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        aria-label={unreadCount ? `Notifications, ${unreadCount} unread` : "Notifications"}
      >
        <Bell size={20} />
        {unreadCount > 0 && (
          <span className="absolute -top-1.5 -right-1.5 min-w-5 rounded-full bg-ticket px-1 text-center text-xs leading-5 font-bold text-on-ticket">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>
      {isOpen && <NotificationDropdown onClose={() => setIsOpen(false)} />}
    </div>
  );
}

export default NotificationBell;
