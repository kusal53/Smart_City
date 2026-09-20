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

