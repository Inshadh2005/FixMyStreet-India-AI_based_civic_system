import React from "react";
import { Link } from "react-router-dom";
import { ThumbsUp, MessageCircle, MapPin, ArrowRight } from "lucide-react";
import { ReportDocument } from "../../types";
import { getCategoryEmoji, getStatusBadgeStyles, formatRelativeTime } from "../../utils/helpers";

interface ReportCardProps {
  report: ReportDocument;
  onVoteClick?: (e: React.MouseEvent) => void;
  currentUserId?: string;
}

export default function ReportCard({ report, onVoteClick, currentUserId }: ReportCardProps) {
  const statusInfo = getStatusBadgeStyles(report.status);
  const hasVoted = report.votedUserIds?.includes(currentUserId || "");

  return (
    <div
      id={`report-card-${report.id}`}
      className="bg-white rounded-2xl shadow-sm hover:shadow-md border border-gray-100 overflow-hidden transition-all duration-300 flex flex-col group"
    >
      <Link to={`/report/${report.id}`} className="block relative h-48 w-full overflow-hidden bg-gray-100">
        <img
          src={report.images[0]?.url || "https://images.unsplash.com/photo-1594818379496-da1e345b0ebd?auto=format&fit=crop&q=80&w=600"}
          alt={report.title}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          referrerPolicy="no-referrer"
        />
        {/* Status Badge overlay */}
        <div className="absolute top-3 right-3 z-10">
          <span className={`px-3 py-1 rounded-full text-xs font-bold shadow-md flex items-center gap-1 ${statusInfo.bg} ${statusInfo.text}`}>
            {statusInfo.label}
          </span>
        </div>
        
        {/* Category circle overlay */}
        <div className="absolute bottom-3 left-3 bg-white/95 backdrop-blur shadow-md px-2.5 py-1 rounded-xl text-xs font-bold flex items-center gap-1.5 text-gray-800">
          <span>{getCategoryEmoji(report.category)}</span>
          <span className="capitalize">{report.category.replace("_", " ")}</span>
        </div>
      </Link>

      <div className="p-4 flex flex-col flex-1">
        <div className="flex-1">
          <Link to={`/report/${report.id}`} className="block hover:text-orange-500 transition-colors">
            <h3 className="font-bold text-gray-800 text-base leading-tight line-clamp-2">
              {report.title}
            </h3>
          </Link>
          
          <div className="flex items-center gap-1 text-gray-500 text-xs mt-2">
            <MapPin size={13} className="text-gray-400 shrink-0" />
            <span className="truncate">{report.location.address}</span>
          </div>

          <p className="text-gray-600 text-xs line-clamp-2 mt-2 leading-relaxed">
            {report.description || "No description provided."}
          </p>
        </div>

        {/* Footer interactions */}
        <div className="flex items-center justify-between border-t border-gray-50 pt-3 mt-4 text-gray-500 text-xs">
          <div className="flex items-center gap-4">
            <button
              onClick={onVoteClick}
              id={`vote-btn-${report.id}`}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg transition-colors ${
                hasVoted 
                  ? "text-orange-600 bg-orange-50 font-bold" 
                  : "hover:bg-gray-50 text-gray-500 hover:text-gray-700"
              }`}
            >
              <ThumbsUp size={14} className={hasVoted ? "fill-orange-600 stroke-orange-600" : ""} />
              <span>{report.upvotes}</span>
            </button>

            <div className="flex items-center gap-1.5 px-1 py-1.5 text-gray-500">
              <MessageCircle size={14} />
              <span>{report.commentsCount || 0}</span>
            </div>
          </div>

          <span className="text-gray-400 font-medium text-[11px]">
            {formatRelativeTime(report.createdAt)}
          </span>
        </div>
      </div>
    </div>
  );
}
