import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { CheckCircle2, Clock3, Eye, FileText, Loader2, MapPin, Search, Trash2, Users, Wrench } from "lucide-react";
import Sidebar from "../components/Sidebar";
import StatusControl from "../components/StatusControl";
import { StatusPill } from "../components/ReportCard";
import { CATEGORIES, categoryOf, deleteReport, formatDate, getAuthorityStats, getReportsPage, getUser, timeAgo } from "../lib/storage";

const PAGE_SIZE = 25;

function AuthorityDashboard() {
  const user = getUser();
  const [status, setStatus] = useState("pending");
  const [category, setCategory] = useState("all");
  const [search, setSearch] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [page, setPage] = useState(1);
  const [reports, setReports] = useState([]);
  const [total, setTotal] = useState(0);
  const [stats, setStats] = useState({ pending: 0, in_progress: 0, resolved: 0, total: 0, new_last_24_hours: 0 });
  const [expanded, setExpanded] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => {
      setPage(1);
      setSearchTerm(search.trim());
    }, 250);
    return () => clearTimeout(timer);
  }, [search]);

  const loadQueue = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getReportsPage({
        scope: "ward",
        status,
        category,
        q: searchTerm,
        limit: PAGE_SIZE,
        offset: (page - 1) * PAGE_SIZE,
      });
      if (page > 1 && (page - 1) * PAGE_SIZE >= data.total) {
        setPage(Math.max(1, Math.ceil(data.total / PAGE_SIZE)));
        return;
      }
      setReports(data.reports);
      setTotal(data.total);
      setError("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [status, category, searchTerm, page]);

  const loadStats = useCallback(async () => {
    try {
      setStats(await getAuthorityStats());
    } catch (err) {
      setError(err.message);
    }
  }, []);

  useEffect(() => {
    loadQueue();
  }, [loadQueue]);

  useEffect(() => {
    loadStats();
    const receive = (event) => {
      if ((event.detail || []).some((notification) => notification.report_id)) {
        loadQueue();
        loadStats();
      }
    };
    window.addEventListener("ck-notifications", receive);
    return () => window.removeEventListener("ck-notifications", receive);
  }, [loadQueue, loadStats]);

  function chooseStatus(next) {
    setStatus(next);
    setPage(1);
    setExpanded(null);
  }

  async function handleUpdated(updated) {
    setReports((current) => current.map((report) => Number(report.id) === Number(updated.id) ? updated : report));
    await Promise.all([loadStats(), loadQueue()]);
  }

  async function handleDelete(report) {
    const confirmed = window.confirm(
      `Permanently delete ${report.ticket_id} — ${report.title}? This also removes its comments, status history, notifications and attached photos.`,
    );
    if (!confirmed) return;

    setDeleting(report.id);
    setError("");
    try {
      await deleteReport(report.id);
      setExpanded(null);
      await Promise.all([loadStats(), loadQueue()]);
    } catch (err) {
      setError(err.message);
    } finally {
      setDeleting(null);
    }
  }

  const statusTabs = [
    { key: "pending", label: "Needs review", count: stats.pending, icon: Clock3 },
    { key: "in_progress", label: "In progress", count: stats.in_progress, icon: Wrench },
    { key: "resolved", label: "Resolved", count: stats.resolved, icon: CheckCircle2 },
    { key: "all", label: "All reports", count: stats.total, icon: FileText },
  ];
  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />

