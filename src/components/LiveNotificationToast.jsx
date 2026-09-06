import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Bell, X } from "lucide-react";
import { markNotificationRead } from "../lib/storage";

export default function LiveNotificationToast() {
  const [notification, setNotification] = useState(null);
  const location = useLocation();

  useEffect(() => {
    const receive = (event) => {
      const latest = [...(event.detail || [])].sort(
        (a, b) => new Date(b.created_at) - new Date(a.created_at) || b.id - a.id,
      )[0];
      if (latest) setNotification(latest);
    };

    window.addEventListener("ck-notifications", receive);
    return () => window.removeEventListener("ck-notifications", receive);
  }, []);

  useEffect(() => {
    if (!notification) return undefined;
    const timer = window.setTimeout(() => setNotification(null), 8000);
    return () => window.clearTimeout(timer);
  }, [notification]);

  useEffect(() => {
    if (location.pathname === "/notifications") setNotification(null);
  }, [location.pathname]);

  if (!notification || location.pathname === "/notifications") return null;

