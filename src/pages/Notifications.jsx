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

