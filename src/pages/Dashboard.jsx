import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Bell, Search, SlidersHorizontal, Clock, RefreshCw, CheckCircle2, ArrowRight, MapPin, Users } from "lucide-react";
import Sidebar from "../components/Sidebar";
import ReportCard from "../components/ReportCard";
import { getUser, fullName, initials, getReports, getReportStats, getNotifications, toggleReportUpvote, CATEGORIES, STATUSES } from "../lib/storage";

function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good Morning";
  if (hour < 17) return "Good Afternoon";
  return "Good Evening";
}

function Dashboard() {
  const navigate = useNavigate();
  const user = getUser();
  const [reports, setReports] = useState([]);
  const [stats, setStats] = useState({ pending: 0, in_progress: 0, resolved: 0, ward: 0 });
  const [unread, setUnread] = useState(0);
  const [query, setQuery] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [status, setStatus] = useState("all");
  const [category, setCategory] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    getReportStats().then(setStats).catch((err) => setError(err.message));
    getNotifications()
      .then((data) => setUnread(data.unread))
      .catch(() => {});
  }, []);

  useEffect(() => {
    let active = true;
    const timer = setTimeout(() => {
      getReports({ scope: "ward", status, category, q: query.trim(), limit: 20 })
        .then((list) => {
          if (!active) return;
          setReports(list);
          setError("");
        })
        .catch((err) => active && setError(err.message))
        .finally(() => active && setLoading(false));
    }, query.trim() ? 300 : 0);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [status, category, query]);

  useEffect(() => {
    let active = true;
    const receive = (event) => {
      const reportIds = (event.detail || []).map((notification) => notification.report_id).filter(Boolean);
      if (!reportIds.length) return;
      Promise.all([
        getReports({ scope: "ward", status, category, q: query.trim(), limit: 20 }),
        getReportStats(),
      ]).then(([list, nextStats]) => {
        if (!active) return;
        setReports(list);
        setStats(nextStats);
      }).catch((err) => active && setError(err.message));
    };
    window.addEventListener("ck-notifications", receive);
    return () => {
      active = false;
      window.removeEventListener("ck-notifications", receive);
    };
  }, [status, category, query]);

  async function handleUpvote(id) {
    try {
      const result = await toggleReportUpvote(id);
      setReports((prev) => prev.map((r) => (r.id === id ? { ...r, ...result } : r)));
    } catch (err) {
      setError(err.message);
    }
  }

  const stat = [
    { key: "pending", icon: Clock, value: stats.pending, label: "Pending" },
    { key: "in_progress", icon: RefreshCw, value: stats.in_progress, label: "In Progress" },
    { key: "resolved", icon: CheckCircle2, value: stats.resolved, label: "Resolved" },
    { key: "ward", icon: Users, value: stats.ward, label: "In your ward" },
  ];

