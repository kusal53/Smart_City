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

