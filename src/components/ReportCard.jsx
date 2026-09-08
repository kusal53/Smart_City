import { Link } from "react-router-dom";
import { MapPin, ThumbsUp, MessageSquare } from "lucide-react";
import { categoryOf, statusLabel, timeAgo } from "../lib/storage";

const statusStyles = {
  pending: "bg-amber-50 text-amber-600",
  in_progress: "bg-blue-50 text-blue-600",
  resolved: "bg-emerald-50 text-emerald-600",
};

export function StatusPill({ status }) {
  return <span className={`text-[11px] font-semibold px-3 py-1 rounded-full shrink-0 ${statusStyles[status]}`}>{statusLabel(status).toUpperCase()}</span>;
}

function ReportCard({ report, onUpvote }) {
  const { icon: Icon, label } = categoryOf(report.category);
  const voted = report.upvoted;
  const replies = report.comment_count;

