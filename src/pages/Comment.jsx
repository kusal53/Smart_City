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

