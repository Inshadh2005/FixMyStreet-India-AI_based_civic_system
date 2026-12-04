import { IssueCategory, ReportStatus } from "../types";

export function getCategoryEmoji(category: IssueCategory): string {
  const emojis: Record<IssueCategory, string> = {
    [IssueCategory.POTHOLE]: "🕳️",
    [IssueCategory.GARBAGE]: "🗑️",
    [IssueCategory.STREETLIGHT]: "💡",
    [IssueCategory.FLOODING]: "🌊",
    [IssueCategory.ROAD_DAMAGE]: "🚧",
    [IssueCategory.SEWAGE]: "🚰",
    [IssueCategory.ENCROACHMENT]: "🏗️",
    [IssueCategory.OTHER]: "📋",
  };
  return emojis[category] || "📍";
}

export function getCategoryLabel(category: IssueCategory): string {
  const labels: Record<IssueCategory, string> = {
    [IssueCategory.POTHOLE]: "Pothole",
    [IssueCategory.GARBAGE]: "Garbage Pile",
    [IssueCategory.STREETLIGHT]: "Broken Light",
    [IssueCategory.FLOODING]: "Flooding",
    [IssueCategory.ROAD_DAMAGE]: "Road Damage",
    [IssueCategory.SEWAGE]: "Sewage Leak",
    [IssueCategory.ENCROACHMENT]: "Encroachment",
    [IssueCategory.OTHER]: "Other",
  };
  return labels[category] || "Issue";
}

export function getStatusBadgeStyles(status: ReportStatus): { bg: string; text: string; label: string } {
  const config: Record<ReportStatus, { bg: string; text: string; label: string }> = {
    [ReportStatus.OPEN]: { bg: "bg-red-50 border border-red-200", text: "text-red-700", label: "🔴 Open" },
    [ReportStatus.ACKNOWLEDGED]: { bg: "bg-blue-50 border border-blue-200", text: "text-blue-700", label: "🔵 Acknowledged" },
    [ReportStatus.IN_PROGRESS]: { bg: "bg-amber-50 border border-amber-200", text: "text-amber-700", label: "🟡 In Progress" },
    [ReportStatus.RESOLVED]: { bg: "bg-green-50 border border-green-200", text: "text-green-700", label: "🟢 Resolved" },
    [ReportStatus.CLOSED]: { bg: "bg-gray-50 border border-gray-200", text: "text-gray-700", label: "⚫ Closed" },
  };
  return config[status] || { bg: "bg-gray-50", text: "text-gray-700", label: status };
}

export function formatRelativeTime(dateString: string): string {
  try {
    const elapsed = Date.now() - new Date(dateString).getTime();
    const minutes = Math.floor(elapsed / 60000);
    const hours = Math.floor(minutes / 600);
    const days = Math.floor(hours / 24);

    if (minutes < 1) return "Just now";
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    return `${days}d ago`;
  } catch (error) {
    return "Recently";
  }
}
