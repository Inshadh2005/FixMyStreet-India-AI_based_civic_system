import React from "react";
import { ReportStatus, StatusTimelineEntry } from "../../types";
import { getStatusBadgeStyles } from "../../utils/helpers";
import { AlertCircle, Eye, CheckCircle2, Flame, HelpCircle } from "lucide-react";

interface StatusTimelineProps {
  statusHistory: StatusTimelineEntry[];
}

export default function StatusTimeline({ statusHistory }: StatusTimelineProps) {
  const getStatusIcon = (status: ReportStatus) => {
    switch (status) {
      case ReportStatus.OPEN:
        return <AlertCircle size={16} className="text-red-600" />;
      case ReportStatus.ACKNOWLEDGED:
        return <Eye size={16} className="text-blue-600" />;
      case ReportStatus.IN_PROGRESS:
        return <Flame size={16} className="text-amber-600" />;
      case ReportStatus.RESOLVED:
        return <CheckCircle2 size={16} className="text-green-600" />;
      default:
        return <HelpCircle size={16} className="text-gray-500" />;
    }
  };

  const getStatusBorderColor = (status: ReportStatus) => {
    switch (status) {
      case ReportStatus.OPEN:
        return "border-red-300 bg-red-50";
      case ReportStatus.ACKNOWLEDGED:
        return "border-blue-300 bg-blue-50";
      case ReportStatus.IN_PROGRESS:
        return "border-amber-300 bg-amber-50";
      case ReportStatus.RESOLVED:
        return "border-green-300 bg-green-50";
      default:
        return "border-gray-300 bg-gray-50";
    }
  };

  const sortedHistory = [...statusHistory].sort(
    (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  );

  return (
    <div className="space-y-4">
      {sortedHistory.map((entry, index) => {
        const badgeStyle = getStatusBadgeStyles(entry.status);
        return (
          <div key={index} className="flex gap-4 relative" id={`timeline-entry-${index}`}>
            {/* Timeline Line */}
            {index < sortedHistory.length - 1 && (
              <div className="absolute left-[15px] top-6 bottom-[-24px] w-0.5 bg-gray-200 z-0" />
            )}

            {/* Icon bubble */}
            <div
              className={`w-8 h-8 rounded-full border-2 flex items-center justify-center z-10 shrink-0 ${getStatusBorderColor(
                entry.status
              )}`}
            >
              {getStatusIcon(entry.status)}
            </div>

            {/* Content card */}
            <div className="bg-gray-50 border border-gray-100 rounded-2xl p-4 flex-1 shadow-sm">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <span className="font-bold text-gray-800 text-sm capitalize">
                  {entry.status.replace("_", " ")}
                </span>
                <span className="text-[10px] text-gray-400 font-medium">
                  {new Date(entry.timestamp).toLocaleString("en-IN", {
                    day: "numeric",
                    month: "short",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </span>
              </div>
              
              <p className="text-gray-600 text-xs mt-1.5 font-medium leading-relaxed">
                {entry.note}
              </p>

              <div className="mt-2 pt-2 border-t border-gray-200/50 flex items-center gap-1.5 text-[10px] text-gray-400 font-semibold uppercase tracking-wider">
                <span>By:</span>
                <span className="text-gray-600">{entry.updatedByName}</span>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
