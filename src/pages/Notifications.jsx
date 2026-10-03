import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Bell, CircleCheck, MessageSquare, FileText, Trash2 } from "lucide-react";
import Sidebar from "../components/Sidebar";
import { getNotifications, getUnread, markNotificationsRead, markNotificationRead, deleteNotification, clearNotifications, timeAgo } from "../lib/storage";

// One icon treatment across the app: violet-50 tile, violet-600 glyph.
const typeIcons = {
  status: CircleCheck,
  comment: MessageSquare,
  report: FileText,
};

function Notifications() {
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState([]);
  const [unread, setUnread] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    getNotifications()
      .then((data) => {
        if (!active) return;
        setNotifications((current) => mergeNotifications(current, data.notifications));
        setUnread(data.unread);
      })
      .catch((err) => active && setError(err.message))
      .finally(() => active && setLoading(false));

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const receive = (event) => {
      setNotifications((current) => mergeNotifications(current, event.detail || []));
      setUnread(getUnread());
    };

    window.addEventListener("ck-notifications", receive);
    return () => window.removeEventListener("ck-notifications", receive);
  }, []);

  async function handleMarkRead() {
    try {
      const data = await markNotificationsRead();
      setNotifications(data.notifications);
      setUnread(data.unread);
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleClear() {
    try {
      const data = await clearNotifications();
      setNotifications(data.notifications);
      setUnread(data.unread);
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(event, notificationId) {
    event.preventDefault();
    event.stopPropagation();
    try {
      const data = await deleteNotification(notificationId);
      setNotifications(data.notifications);
      setUnread(data.unread);
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleOpen(event, notification) {
    if (notification.read) return;

    event.preventDefault();
    try {
      const count = await markNotificationRead(notification.id);
      setNotifications((current) => current.map((item) => item.id === notification.id ? { ...item, read: true } : item));
      setUnread(count);
      navigate(notification.report_id ? `/comment/${notification.report_id}` : "/dashboard");
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />

      <main className="flex-1 min-w-0 p-6 pb-24 md:pb-6">
        <div className="flex items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-4">
            <button onClick={() => navigate(-1)} aria-label="Go back" className="text-gray-700">
              <ArrowLeft size={20} />
            </button>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Notifications</h1>
              <p className="text-sm text-gray-400 mt-1">{unread > 0 ? `${unread} unread` : "You are all caught up"}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {unread > 0 && (
              <button onClick={handleMarkRead} className="bg-purple-100 text-purple-700 text-sm font-semibold px-4 py-2 rounded-full hover:bg-purple-200">
                Mark all read
              </button>
            )}
            {notifications.length > 0 && (
              <button onClick={handleClear} aria-label="Clear notifications" className="w-9 h-9 rounded-full flex items-center justify-center text-gray-400 hover:bg-gray-100 hover:text-red-500">
                <Trash2 size={18} />
              </button>
            )}
          </div>
        </div>

        {error && <p className="text-sm text-red-500 mb-4">{error}</p>}

