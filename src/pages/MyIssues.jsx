import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { PlusCircle, ClipboardList } from "lucide-react";
import Sidebar from "../components/Sidebar";
import ReportCard from "../components/ReportCard";
import { getUser, getReports, getReportStats, toggleReportUpvote, STATUSES } from "../lib/storage";


function MyIssues() {
  const user = getUser();
  const [reports, setReports] = useState([]);
  const [counts, setCounts] = useState({ pending: 0, in_progress: 0, resolved: 0, total: 0 });
  const [searchParams, setSearchParams] = useSearchParams();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const status = searchParams.get("status") || "all";

  useEffect(() => {
    let active = true;
    setLoading(true);
    Promise.all([getReports({ scope: "mine", status }), getReportStats()])
      .then(([list, stats]) => {
        if (!active) return;
        setReports(list);
        setCounts(stats);
        setError("");
      })
      .catch((err) => active && setError(err.message))
      .finally(() => active && setLoading(false));

    return () => {
      active = false;
    };
  }, [status]);

