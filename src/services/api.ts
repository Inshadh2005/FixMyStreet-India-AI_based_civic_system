import { 
  ReportDocument, 
  UserProfile, 
  CommentEntry, 
  ReportStatus, 
  IssueCategory, 
  IssueSeverity, 
  AIClassification 
} from "../types";

export async function fetchSession(): Promise<{ user: UserProfile | null }> {
  try {
    const res = await fetch("/api/auth/session");
    if (!res.ok) throw new Error("Failed to load session");
    return await res.json();
  } catch (error) {
    console.error(error);
    return { user: null };
  }
}

export async function loginAs(role: 'citizen' | 'authority', displayName?: string, phone?: string): Promise<{ user: UserProfile }> {
  const res = await fetch("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ role, displayName, phone })
  });
  if (!res.ok) throw new Error("Login failed");
  return await res.json();
}

export async function fetchReports(filters?: { status?: string; category?: string; search?: string; reporterId?: string }): Promise<{ reports: ReportDocument[] }> {
  const params = new URLSearchParams();
  if (filters) {
    if (filters.status) params.append("status", filters.status);
    if (filters.category) params.append("category", filters.category);
    if (filters.search) params.append("search", filters.search);
    if (filters.reporterId) params.append("reporterId", filters.reporterId);
  }
  const res = await fetch(`/api/reports?${params.toString()}`);
  if (!res.ok) throw new Error("Failed to load reports");
  return await res.json();
}

export async function fetchReportDetails(id: string): Promise<{ report: ReportDocument; comments: CommentEntry[] }> {
  const res = await fetch(`/api/reports/${id}`);
  if (!res.ok) throw new Error("Failed to load report details");
  return await res.json();
}

export async function submitReport(reportData: {
  title: string;
  description: string;
  category: IssueCategory;
  severity: IssueSeverity;
  location: { lat: number; lng: number; address: string; ward: string; pincode: string; city: string };
  anonymous: boolean;
  reporterId: string;
  reporterName: string;
  reporterPhoto: string;
  image: string; // base64
  aiClassification?: AIClassification | null;
}): Promise<{ report: ReportDocument }> {
  const res = await fetch("/api/reports", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(reportData)
  });
  if (!res.ok) throw new Error("Failed to submit report");
  return await res.json();
}

export async function voteReport(id: string, userId: string): Promise<{ report: ReportDocument }> {
  const res = await fetch(`/api/reports/${id}/vote`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ userId })
  });
  if (!res.ok) throw new Error("Failed to vote");
  return await res.json();
}

export async function updateReportStatus(
  id: string, 
  status: ReportStatus, 
  note: string, 
  authorityId: string, 
  authorityName: string
): Promise<{ report: ReportDocument }> {
  const res = await fetch(`/api/reports/${id}/status`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status, note, authorityId, authorityName })
  });
  if (!res.ok) throw new Error("Failed to update status");
  return await res.json();
}

export async function addComment(
  reportId: string, 
  commentData: { userId: string; userName: string; userPhoto: string; userRole: string; text: string }
): Promise<{ comment: CommentEntry; commentsCount: number }> {
  const res = await fetch(`/api/reports/${reportId}/comments`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(commentData)
  });
  if (!res.ok) throw new Error("Failed to add comment");
  return await res.json();
}

export async function fetchAnalytics(): Promise<{
  totalReports: number;
  openReports: number;
  resolvedReports: number;
  inProgressReports: number;
  avgResolutionDays: number;
  categoryStats: Record<string, number>;
  dailyTrend: { date: string; count: number }[];
  hotspots: { lat: number; lng: number; intensity: number }[];
}> {
  const res = await fetch("/api/analytics");
  if (!res.ok) throw new Error("Failed to load analytics");
  return await res.json();
}

export async function classifyImageWithAI(imageBase64: string): Promise<AIClassification> {
  const res = await fetch("/api/ai/classify", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ imageBase64 })
  });
  if (!res.ok) throw new Error("AI classification failed");
  return await res.json();
}
