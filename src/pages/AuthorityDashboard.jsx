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

      <main className="flex-1 min-w-0 p-5 pb-24 md:p-8 md:pb-8">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-wrap items-start justify-between gap-4 mb-7">
            <div>
              <p className="text-xs font-bold tracking-widest text-violet-600 uppercase">Ward operations</p>
              <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mt-1">Officer workspace</h1>
              <p className="text-sm text-gray-500 mt-1">Review incoming reports, update progress, and leave a clear resolution note.</p>
              <p className="flex items-center gap-1.5 text-xs text-gray-400 mt-2"><MapPin size={14} />{user?.ward || "Your ward"}</p>
            </div>
            <div className="flex items-center gap-2 rounded-2xl border border-gray-100 bg-white px-4 py-3 text-sm text-gray-600">
              <Users size={17} className="text-violet-600" />
              <span><strong className="text-gray-900">{stats.new_last_24_hours}</strong> new in the last 24 hours</span>
            </div>
          </div>

          <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 mb-6">
            {statusTabs.map(({ key, label, count, icon: Icon }) => (
              <button key={key} onClick={() => chooseStatus(key)} className={`rounded-2xl border p-4 text-left transition-colors ${status === key ? "bg-violet-50 border-violet-300" : "bg-white border-gray-100 hover:border-violet-200"}`}>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-medium text-gray-500">{label}</span>
                  <Icon size={18} className={status === key ? "text-violet-600" : "text-gray-400"} />
                </div>
                <p className="text-2xl font-bold text-gray-900 mt-2">{count}</p>
              </button>
            ))}
          </div>

          <div className="flex flex-col lg:flex-row gap-3 mb-4">
            <label className="flex items-center gap-3 bg-white border border-gray-100 rounded-2xl px-4 py-3 flex-1">
              <Search size={18} className="text-gray-400 shrink-0" />
              <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search ticket, issue, category or location" className="w-full outline-none text-sm text-gray-700 placeholder:text-gray-400" />
            </label>
            <select value={category} onChange={(event) => { setCategory(event.target.value); setPage(1); }} aria-label="Filter by category" className="bg-white border border-gray-100 rounded-2xl px-4 py-3 text-sm text-gray-600 outline-none">
              <option value="all">All categories</option>
              {CATEGORIES.map((item) => <option key={item.key} value={item.key}>{item.label}</option>)}
            </select>
          </div>

          {error && <p role="alert" className="text-sm text-red-600 mb-4">{error}</p>}

          <div className="flex items-center justify-between gap-3 mb-3">
            <h2 className="font-bold text-gray-900">{statusTabs.find((item) => item.key === status)?.label} <span className="text-sm font-normal text-gray-400">({total})</span></h2>
            <span className="text-xs text-gray-400">Sorted newest first</span>
          </div>

