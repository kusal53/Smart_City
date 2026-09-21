import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, MapPin, ThumbsUp, CheckCircle2 } from "lucide-react";
import Sidebar from "../components/Sidebar";
import { StatusPill } from "../components/ReportCard";
import CommentThread from "../components/CommentThread";
import StatusControl from "../components/StatusControl";
import { getUser, fullName, initials, getReport, getReportHistory, getComments, addComment, toggleCommentUpvote, toggleReportUpvote, categoryOf, timeAgo, formatDate, statusLabel } from "../lib/storage";

function Comment() {
  const { id } = useParams();
  const navigate = useNavigate();
  const user = getUser();
  const [report, setReport] = useState(null);
  const [comments, setComments] = useState([]);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const currentUser = { id: user.id, name: fullName(user), initials: initials(fullName(user)) };

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    setReport(null);

    const refresh = () => Promise.all([getReport(id), getComments(id), getReportHistory(id)])
      .then(([found, list, events]) => {
        if (!active) return;
        setReport(found);
        setComments(list);
        setHistory(events);
      })
      .catch((err) => active && setError(err.message))
      .finally(() => active && setLoading(false));

    refresh();
    const receive = (event) => {
      if ((event.detail || []).some((notification) => Number(notification.report_id) === Number(id))) refresh();
    };
    window.addEventListener("ck-notifications", receive);

    return () => {
      active = false;
      window.removeEventListener("ck-notifications", receive);
    };
  }, [id]);

  async function handleStatusUpdated(updated) {
    setReport(updated);
    try {
      setHistory(await getReportHistory(updated.id));
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleUpvoteReport() {
    try {
      const result = await toggleReportUpvote(report.id);
      setReport((prev) => ({ ...prev, ...result }));
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleSubmitComment(body, options) {
    setComments(await addComment(report.id, body, options));
    setReport((prev) => ({ ...prev, comment_count: prev.comment_count + 1 }));
  }

  async function handleUpvoteComment(commentId) {
    try {
      setComments(await toggleCommentUpvote(commentId));
    } catch (err) {
      setError(err.message);
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-screen bg-gray-50">
        <Sidebar />
        <main className="flex-1 min-w-0 p-6 pb-24 md:pb-6">
          <div className="bg-white border border-gray-100 rounded-2xl py-16 text-center max-w-2xl mx-auto">
            <p className="text-sm text-gray-400">Loading this report...</p>
          </div>
        </main>
      </div>
    );
  }

  if (!report) {
    return (
      <div className="flex min-h-screen bg-gray-50">
        <Sidebar />
        <main className="flex-1 min-w-0 p-6 pb-24 md:pb-6">
          <div className="bg-white border border-gray-100 rounded-2xl py-16 text-center max-w-2xl mx-auto">
            <p className="text-sm font-medium text-gray-700">This report is no longer available</p>
            <p className="text-xs text-gray-400 mt-1">{error || "It may have been removed."}</p>
            <Link to="/dashboard" className="inline-block mt-4 bg-purple-700 text-white text-sm font-semibold px-5 py-2.5 rounded-2xl hover:bg-purple-800 transition-colors">
              Back to dashboard
            </Link>
          </div>
        </main>
      </div>
    );
  }

  const { icon: Icon, label } = categoryOf(report.category);

  // An officer only runs the reports in their own ward. The API enforces both halves
  // of this again, so a resident who forces the panel open still gets nowhere.
  const canSetStatus = user.role === "authority" && Number(user.ward_id) === Number(report.ward_id);

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />

      <main className="flex-1 min-w-0 p-6 pb-24 md:pb-6">
        <div className="max-w-2xl mx-auto">
          <div className="flex items-center gap-4 mb-6">
            <button onClick={() => navigate(-1)} aria-label="Go back" className="text-gray-700">
              <ArrowLeft size={20} />
            </button>
            <h1 className="text-lg font-bold text-gray-900">{canSetStatus ? "Review report" : "Report discussion"}</h1>
          </div>

