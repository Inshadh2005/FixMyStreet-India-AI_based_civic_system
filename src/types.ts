export enum IssueCategory {
  POTHOLE = 'pothole',
  GARBAGE = 'garbage',
  STREETLIGHT = 'streetlight',
  FLOODING = 'flooding',
  ROAD_DAMAGE = 'road_damage',
  SEWAGE = 'sewage',
  ENCROACHMENT = 'encroachment',
  OTHER = 'other'
}

export enum IssueSeverity {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  CRITICAL = 'critical'
}

export enum ReportStatus {
  OPEN = 'open',
  ACKNOWLEDGED = 'acknowledged',
  IN_PROGRESS = 'in_progress',
  RESOLVED = 'resolved',
  CLOSED = 'closed'
}

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  phone: string;
  photoURL: string;
  role: 'citizen' | 'authority' | 'admin';
  civicScore: number;
  badges: string[];
  reportsCount: number;
  resolvedCount: number;
  city: string;
  defaultWard: string;
  language: 'en' | 'hi';
}

export interface StatusTimelineEntry {
  status: ReportStatus;
  timestamp: string;
  updatedBy: string;
  updatedByName: string;
  note: string;
}

export interface CommentEntry {
  id: string;
  reportId: string;
  userId: string;
  userName: string;
  userPhoto: string;
  userRole: string;
  text: string;
  createdAt: string;
}

export interface AIClassification {
  category: IssueCategory;
  confidence: number;
  suggestedTitle: string;
  suggestedDescription: string;
  severityEstimate: IssueSeverity;
  safetyRisk: boolean;
  severityReason?: string;
}

export interface ReportLocation {
  lat: number;
  lng: number;
  address: string;
  ward: string;
  pincode: string;
  city: string;
}

export interface ReportImage {
  url: string;
  uploadedAt: string;
}

export interface ReportDocument {
  id: string;
  reporterId: string;
  reporterName: string;
  reporterPhoto: string;
  anonymous: boolean;
  title: string;
  description: string;
  category: IssueCategory;
  severity: IssueSeverity;
  aiClassification: AIClassification | null;
  location: ReportLocation;
  images: ReportImage[];
  status: ReportStatus;
  statusHistory: StatusTimelineEntry[];
  upvotes: number;
  votedUserIds: string[]; // Keep track of who upvoted to prevent double voting
  commentsCount: number;
  viewsCount: number;
  isVerified: boolean;
  createdAt: string;
  updatedAt: string;
  resolvedAt: string | null;
}

export interface WardAnalytics {
  totalReports: number;
  openReports: number;
  resolvedReports: number;
  avgResolutionDays: number;
  categoryStats: Record<string, number>;
  dailyTrend: { date: string; count: number }[];
  hotspots: { lat: number; lng: number; intensity: number }[];
}
