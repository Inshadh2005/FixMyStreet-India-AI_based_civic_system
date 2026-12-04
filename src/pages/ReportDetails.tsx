import React, { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useApp } from "../store/AppContext";
import { TRANSLATIONS } from "../utils/translations";
import { updateReportStatus, addComment, voteReport, fetchReportDetails } from "../services/api";
import { ReportDocument, ReportStatus } from "../types";
import { getCategoryEmoji, getStatusBadgeStyles, formatRelativeTime } from "../utils/helpers";
import StatusTimeline from "../components/reports/StatusTimeline";
import Spinner from "../components/common/Spinner";
import { 
  ArrowLeft, ThumbsUp, MessageCircle, Share2, 
  MapPin, Eye, Clock, Sparkles, Send, ShieldAlert, CheckCircle2 
} from "lucide-react";

export default function ReportDetails() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user, language, refreshUser } = useApp();
  const t = TRANSLATIONS[language];

  const [report, setReport] = useState<ReportDocument | null>(null);
  const [comments, setComments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [commentText, setCommentText] = useState("");
  const [isPostingComment, setIsPostingComment] = useState(false);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const [statusNote, setStatusNote] = useState("");

  const loadData = async () => {
    if (!id) return;
    try {
      const res = await fetchReportDetails(id);
      setReport(res.report);
      setComments(res.comments || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    
    // Subscribe to live updates if possible, or poll
    if (id) {
      const interval = setInterval(loadData, 5000); // 5s simple live-sync polling
      return () => clearInterval(interval);
    }
  }, [id]);

  const handleVote = async () => {
    if (!user || !report) return;
    try {
      const hasVoted = report.votedUserIds?.includes(user.uid);
      setReport(prev => prev ? {
        ...prev,
        upvotes: hasVoted ? Math.max(0, prev.upvotes - 1) : prev.upvotes + 1,
        votedUserIds: hasVoted 
          ? prev.votedUserIds.filter(uid => uid !== user.uid)
          : [...(prev.votedUserIds || []), user.uid]
      } : null);
      
      await voteReport(report.id, user.uid);
      await refreshUser();
    } catch (err) {
      console.error(err);
    }
  };

  const handlePostComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !report || !commentText.trim()) return;

    setIsPostingComment(true);
    try {
      const res = await addComment(report.id, {
        userId: user.uid,
        userName: user.displayName,
        userPhoto: user.photoURL,
        userRole: user.role,
        text: commentText,
      });

      setComments(prev => [...prev, res.comment]);
      setCommentText("");
      setReport(prev => prev ? { ...prev, commentsCount: res.commentsCount } : null);
    } catch (err) {
      console.error(err);
    } finally {
      setIsPostingComment(false);
    }
  };

  const handleStatusUpdate = async (nextStatus: ReportStatus) => {
    if (!user || !report) return;
    setIsUpdatingStatus(true);
    
    const note = statusNote.trim() || `Status changed to ${nextStatus.replace("_", " ")} by officers.`;

    try {
      const res = await updateReportStatus(
        report.id,
        nextStatus,
        note,
        user.uid,
        user.displayName
      );
      setReport(res.report);
      setStatusNote("");
      alert("Status updated and logged in timeline successfully!");
    } catch (error) {
      console.error(error);
      alert("Failed to update status");
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: report?.title,
        text: report?.description,
        url: window.location.href,
      }).catch(console.error);
    } else {
      navigator.clipboard.writeText(window.location.href);
      alert("Report URL copied to clipboard!");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!report) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
        <span className="text-4xl">⚠️</span>
        <h2 className="text-base font-bold text-gray-800 mt-2">Report Not Found</h2>
        <Link to="/" className="text-xs font-bold text-orange-500 mt-4 flex items-center gap-1">
          <ArrowLeft size={14} /> Back to Home Feed
        </Link>
      </div>
    );
  }

  const statusInfo = getStatusBadgeStyles(report.status);
  const hasVoted = report.votedUserIds?.includes(user?.uid || "");

  return (
    <div className="min-h-screen bg-slate-50 pb-28" id="report-detail-screen">
      {/* Absolute floating back button */}
      <div className="relative h-64 w-full bg-gray-200">
        <img
          src={report.images[0]?.url || "https://images.unsplash.com/photo-1594818379496-da1e345b0ebd?auto=format&fit=crop&q=80&w=600"}
          className="w-full h-full object-cover"
          alt={report.title}
          referrerPolicy="no-referrer"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 via-transparent to-black/30" />
        
        <button
          onClick={() => navigate(-1)}
          className="absolute top-4 left-4 z-20 bg-white/90 backdrop-blur rounded-full p-2.5 shadow-md text-gray-700 hover:text-gray-900 active:scale-90 transition"
        >
          <ArrowLeft size={18} />
        </button>

        {/* Category Circle Pill */}
        <div className="absolute bottom-4 left-4 z-20 bg-orange-500 text-white font-extrabold text-xs px-3 py-1.5 rounded-full flex items-center gap-1.5 shadow-lg shadow-orange-500/20">
          <span>{getCategoryEmoji(report.category)}</span>
          <span className="capitalize">{report.category.replace("_", " ")}</span>
        </div>
      </div>

      <div className="max-w-lg mx-auto px-4 mt-4 space-y-4">
        {/* Main Details Card */}
        <div className="bg-white rounded-3xl p-5 border border-gray-100 shadow-sm space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <span className={`px-3 py-1 rounded-full text-xs font-bold shadow-sm ${statusInfo.bg} ${statusInfo.text}`}>
              {statusInfo.label}
            </span>
            <div className="flex items-center gap-3 text-xs text-gray-400 font-semibold">
              <span className="flex items-center gap-1">
                <Eye size={13} /> {report.viewsCount || 0}
              </span>
              <span className="flex items-center gap-1">
                <Clock size={13} /> {formatRelativeTime(report.createdAt)}
              </span>
            </div>
          </div>

          <div className="space-y-2">
            <h1 className="text-xl font-black text-gray-800 leading-snug">{report.title}</h1>
            
            <div className="flex items-center gap-1 text-xs text-gray-500 font-medium">
              <MapPin size={14} className="text-orange-500 shrink-0 stroke-[2.5]" />
              <span className="leading-snug">{report.location.address}</span>
            </div>
          </div>

          <p className="text-gray-600 text-xs leading-relaxed border-t border-gray-50 pt-3">
            {report.description || "No description provided."}
          </p>

          {/* Action Row */}
          <div className="flex items-center justify-between border-t border-gray-100 pt-4 mt-4 gap-2">
            <button
              onClick={handleVote}
              className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-2xl text-xs font-bold transition ${
                hasVoted 
                  ? "bg-orange-500 text-white shadow-md shadow-orange-100" 
                  : "bg-orange-50 text-orange-700 hover:bg-orange-100"
              }`}
            >
              <ThumbsUp size={15} className={hasVoted ? "fill-white" : ""} />
              <span>{hasVoted ? "Upvoted!" : "Upvote"} ({report.upvotes})</span>
            </button>
            <button
              onClick={handleShare}
              className="flex-1 flex items-center justify-center gap-2 py-3 bg-gray-50 hover:bg-gray-100 text-gray-600 rounded-2xl text-xs font-bold transition"
            >
              <Share2 size={15} />
              <span>Share Complaint</span>
            </button>
          </div>
        </div>

        {/* AI Insight details */}
        {report.aiClassification && (
          <div className="bg-purple-50 border border-purple-100 rounded-3xl p-5 shadow-sm space-y-2 relative overflow-hidden">
            <div className="flex items-center gap-2 text-purple-900 font-extrabold text-sm z-10 relative">
              <Sparkles size={16} className="text-purple-600 animate-pulse" />
              <h3>🤖 AI Diagnostic Analysis</h3>
            </div>
            
            <div className="text-xs text-purple-700 space-y-1 z-10 relative font-medium leading-relaxed">
              <p>Severity Estimate: <span className="font-extrabold uppercase text-purple-900">{report.aiClassification.severityEstimate}</span></p>
              <p>Confidence: <span className="font-extrabold">{Math.round(report.aiClassification.confidence * 100)}%</span></p>
              {report.aiClassification.severityReason && (
                <p className="italic text-purple-600 mt-1 leading-snug">
                  "{report.aiClassification.severityReason}"
                </p>
              )}
            </div>
          </div>
        )}

        {/* AUTHORITY OPERATION CONSOLE */}
        {user && user.role === "authority" && (
          <div className="bg-slate-900 text-white rounded-3xl p-5 shadow-xl border border-slate-800 space-y-4">
            <div className="flex items-center gap-2 text-orange-400 font-black text-xs uppercase tracking-widest border-b border-slate-800 pb-2">
              <ShieldAlert size={14} className="stroke-[2.5]" />
              <span>Municipal Desk Operations Console</span>
            </div>

            <div className="space-y-2">
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                Status Action Notes
              </label>
              <input
                type="text"
                id="authority-status-note"
                value={statusNote}
                onChange={(e) => setStatusNote(e.target.value)}
                placeholder="Dispatched maintenance team / Cold patch mix laid..."
                className="w-full px-3 py-2.5 bg-slate-800 border border-slate-700 rounded-xl outline-none text-xs text-white placeholder-slate-500"
              />
            </div>

            <div className="grid grid-cols-3 gap-2">
              {report.status === ReportStatus.OPEN && (
                <button
                  onClick={() => handleStatusUpdate(ReportStatus.ACKNOWLEDGED)}
                  disabled={isUpdatingStatus}
                  className="bg-blue-600 hover:bg-blue-700 py-2.5 rounded-xl text-[10px] font-black tracking-wider uppercase disabled:opacity-50"
                >
                  Acknowledge
                </button>
              )}
              {(report.status === ReportStatus.OPEN || report.status === ReportStatus.ACKNOWLEDGED) && (
                <button
                  onClick={() => handleStatusUpdate(ReportStatus.IN_PROGRESS)}
                  disabled={isUpdatingStatus}
                  className="bg-amber-500 hover:bg-amber-600 py-2.5 rounded-xl text-[10px] font-black tracking-wider uppercase disabled:opacity-50 col-span-2"
                >
                  Start On-Site Work
                </button>
              )}
              {report.status === ReportStatus.IN_PROGRESS && (
                <button
                  onClick={() => handleStatusUpdate(ReportStatus.RESOLVED)}
                  disabled={isUpdatingStatus}
                  className="bg-green-600 hover:bg-green-700 py-2.5 rounded-xl text-[10px] font-black tracking-wider uppercase disabled:opacity-50 col-span-3 flex items-center justify-center gap-1.5"
                >
                  <CheckCircle2 size={12} />
                  <span>Mark Resolved</span>
                </button>
              )}
              {report.status === ReportStatus.RESOLVED && (
                <div className="col-span-3 text-center py-2 bg-green-500/10 text-green-400 text-[10px] font-bold uppercase rounded-xl">
                  ✓ Resolved and Archiving active
                </div>
              )}
            </div>
          </div>
        )}

        {/* Status Timeline */}
        <div className="bg-white rounded-3xl p-5 border border-gray-100 shadow-sm space-y-4">
          <h3 className="font-extrabold text-gray-800 text-sm tracking-tight border-b border-gray-50 pb-2">
            📋 Complaint Track Log
          </h3>
          <StatusTimeline statusHistory={report.statusHistory || []} />
        </div>

        {/* Comments Section */}
        <div className="bg-white rounded-3xl p-5 border border-gray-100 shadow-sm space-y-4">
          <h3 className="font-extrabold text-gray-800 text-sm tracking-tight border-b border-gray-50 pb-2">
            💬 Community Dispatch Updates
          </h3>

          <div className="space-y-3">
            {comments.map((comment) => (
              <div key={comment.id} className="flex gap-3 text-xs border-b border-gray-50 pb-3 last:border-b-0" id={`comment-box-${comment.id}`}>
                <img
                  src={comment.userPhoto || `https://api.dicebear.com/7.x/identicon/svg?seed=${comment.userId}`}
                  className="w-8 h-8 rounded-full bg-gray-100 shrink-0"
                  alt="user"
                />
                <div className="space-y-1 flex-1">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-gray-800">{comment.userName}</span>
                    <span className="text-[10px] text-gray-400 font-semibold">
                      {formatRelativeTime(comment.createdAt)}
                    </span>
                  </div>
                  <span className="text-[9px] bg-slate-100 text-slate-700 px-1.5 py-0.5 rounded font-black uppercase tracking-wider">
                    {comment.userRole}
                  </span>
                  <p className="text-gray-600 mt-1 font-medium leading-relaxed">{comment.text}</p>
                </div>
              </div>
            ))}
          </div>

          <form onSubmit={handlePostComment} className="flex gap-2 pt-2" id="comment-textbox-form">
            <input
              type="text"
              id="comment-text-box"
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder={t.addCommentPlaceholder}
              className="flex-1 bg-gray-50 border border-gray-200 px-4 py-3 rounded-2xl outline-none text-xs text-gray-800 font-medium"
            />
            <button
              type="submit"
              id="post-comment-submit"
              disabled={isPostingComment || !commentText.trim()}
              className="bg-orange-500 hover:bg-orange-600 text-white px-4 rounded-2xl shadow-md transition active:scale-95 flex items-center justify-center shrink-0 disabled:opacity-50"
            >
              <Send size={14} className="stroke-[2.5]" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
