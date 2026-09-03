import { useState } from "react";
import { ThumbsUp, Reply, MessageSquare, ShieldCheck, Send, X } from "lucide-react";
import { timeAgo, initials } from "../lib/storage";

function Avatar({ name, url, isOfficial }) {
  if (url) {
    return <img src={url} alt={name} className="w-9 h-9 rounded-full object-cover" />;
  }
  return <div className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-semibold ${isOfficial ? "bg-violet-600 text-white" : "bg-violet-100 text-violet-700"}`}>{isOfficial ? <ShieldCheck size={18} /> : initials(name)}</div>;
}

function CommentCard({ comment, isReply = false, isVoted, onUpvote, onReplyClick }) {
  const isOfficial = comment.author_role === "authority";

  return (
    <div className={isOfficial ? "rounded-2xl border border-violet-200 bg-white p-4" : isReply ? "rounded-xl bg-gray-50 border border-gray-100 p-4" : "p-4"}>
      {isOfficial && (
        <div className="mb-3 inline-flex items-center gap-1 rounded-full bg-violet-600 px-3 py-1 text-[11px] font-semibold tracking-wide text-white">
          <ShieldCheck size={14} />
          OFFICIAL RESPONSE
        </div>
      )}

      <div className="flex items-start gap-3">
        <Avatar name={comment.author_name} url={comment.author_avatar_url} isOfficial={isOfficial} />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1">
            <span className="font-semibold text-gray-900 text-sm">{comment.author_name}</span>
            {isOfficial && <ShieldCheck size={14} className="text-emerald-500" />}
          </div>
          <p className="text-xs text-gray-400">
            {comment.author_role_label}
            {comment.author_role_label ? " · " : ""}
            {timeAgo(comment.created_at)}
          </p>

          <p className="mt-2 text-sm text-gray-700 leading-relaxed wrap-break-word">{comment.body}</p>

