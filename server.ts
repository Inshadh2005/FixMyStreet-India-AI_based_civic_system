import express from "express";
import path from "path";
import fs from "fs";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";
import { 
  ReportDocument, 
  IssueCategory, 
  IssueSeverity, 
  ReportStatus, 
  UserProfile, 
  CommentEntry,
  StatusTimelineEntry
} from "./src/types";

dotenv.config();

const app = express();
const PORT = 3000;

// Set up directories
const DATA_DIR = path.join(process.cwd(), "data");
const UPLOADS_DIR = path.join(DATA_DIR, "uploads");
const DB_FILE = path.join(DATA_DIR, "database.json");

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR);
}
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR);
}

// Serve static uploads
app.use("/uploads", express.static(UPLOADS_DIR));

// Increase payload limit for base64 image transfers
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

// Initialize database with seeded data if it doesn't exist
interface DatabaseSchema {
  reports: ReportDocument[];
  comments: CommentEntry[];
  users: UserProfile[];
}

const DEFAULT_USERS: UserProfile[] = [
  {
    uid: "user_citizen_1",
    displayName: "Rahul Sharma",
    email: "rahul.sharma@example.in",
    phone: "+919876543210",
    photoURL: "https://api.dicebear.com/7.x/adventurer/svg?seed=Rahul",
    role: "citizen",
    civicScore: 450,
    badges: ["first_report", "5_reports", "verified_citizen", "community_hero"],
    reportsCount: 12,
    resolvedCount: 3,
    city: "Bangalore",
    defaultWard: "Ward 42 (Indiranagar)",
    language: "en"
  },
  {
    uid: "user_authority_1",
    displayName: "BBMP Ward 42 Office (Bangalore)",
    email: "ward42.road@bbmp.gov.in",
    phone: "+918022221111",
    photoURL: "https://api.dicebear.com/7.x/bottts/svg?seed=BBMP",
    role: "authority",
    civicScore: 1200,
    badges: ["resolver", "ward_champion"],
    reportsCount: 0,
    resolvedCount: 42,
    city: "Bangalore",
    defaultWard: "Ward 42 (Indiranagar)",
    language: "en"
  }
];

const SEEDED_REPORTS: ReportDocument[] = [
  {
    id: "report_1",
    reporterId: "user_citizen_1",
    reporterName: "Rahul Sharma",
    reporterPhoto: "https://api.dicebear.com/7.x/adventurer/svg?seed=Rahul",
    anonymous: false,
    title: "Large waterlogged pothole on Indiranagar 100ft Road",
    description: "Extremely deep pothole near the Metro pillar 56. Multiple two-wheelers have skid and crashed here, especially in the evening. Needs urgent attention from municipal road teams.",
    category: IssueCategory.POTHOLE,
    severity: IssueSeverity.CRITICAL,
    aiClassification: {
      category: IssueCategory.POTHOLE,
      confidence: 0.96,
      suggestedTitle: "Road pothole with water logging - danger to riders",
      suggestedDescription: "Deep waterlogged hole in paved road with high traffic flow",
      severityEstimate: IssueSeverity.CRITICAL,
      safetyRisk: true,
      severityReason: "Located on a high-speed major arterial road with active water pooling, presenting an immediate structural risk to passing motorbikes."
    },
    location: {
      lat: 12.9716,
      lng: 77.6412,
      address: "100 Feet Rd, near Pillar 56, Indiranagar, Bengaluru, Karnataka 560038",
      ward: "Ward 42 (Indiranagar)",
      pincode: "560038",
      city: "Bangalore"
    },
    images: [
      {
        url: "https://images.unsplash.com/photo-1515162305285-0293e4767cc2?auto=format&fit=crop&q=80&w=600",
        uploadedAt: new Date(Date.now() - 5 * 24 * 3600 * 1000).toISOString()
      }
    ],
    status: ReportStatus.IN_PROGRESS,
    statusHistory: [
      {
        status: ReportStatus.OPEN,
        timestamp: new Date(Date.now() - 5 * 24 * 3600 * 1000).toISOString(),
        updatedBy: "user_citizen_1",
        updatedByName: "Rahul Sharma",
        note: "Report filed by citizen via FixMyStreet app."
      },
      {
        status: ReportStatus.ACKNOWLEDGED,
        timestamp: new Date(Date.now() - 4 * 24 * 3600 * 1000).toISOString(),
        updatedBy: "user_authority_1",
        updatedByName: "BBMP Ward 42 Office",
        note: "Acknowledged by Road Maintenance Department. Assigned to Site Engineer Prasanna Kumar."
      },
      {
        status: ReportStatus.IN_PROGRESS,
        timestamp: new Date(Date.now() - 2 * 24 * 3600 * 1000).toISOString(),
        updatedBy: "user_authority_1",
        updatedByName: "BBMP Ward 42 Office",
        note: "Barricades placed. Asphalt mix scheduled for repair."
      }
    ],
    upvotes: 84,
    votedUserIds: [],
    commentsCount: 2,
    viewsCount: 245,
    isVerified: true,
    createdAt: new Date(Date.now() - 5 * 24 * 3600 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 2 * 24 * 3600 * 1000).toISOString(),
    resolvedAt: null
  },
  {
    id: "report_2",
    reporterId: "user_citizen_1",
    reporterName: "Ananya Iyer",
    reporterPhoto: "https://api.dicebear.com/7.x/adventurer/svg?seed=Ananya",
    anonymous: false,
    title: "Overflowing garbage dump near Central Park, Indiranagar",
    description: "Garbage has not been collected for the last 4 days. Street dogs are scattering it across the pavement, blocking pedestrian access and emitting a foul smell.",
    category: IssueCategory.GARBAGE,
    severity: IssueSeverity.HIGH,
    aiClassification: {
      category: IssueCategory.GARBAGE,
      confidence: 0.94,
      suggestedTitle: "Pavement garbage accumulation",
      suggestedDescription: "Uncontrolled refuse dumping on urban footpath",
      severityEstimate: IssueSeverity.HIGH,
      safetyRisk: false,
      severityReason: "Hazardous biological refuse creating public health risk on pedestrian walkways."
    },
    location: {
      lat: 12.9784,
      lng: 77.6408,
      address: "Indiranagar Central Park Road, Bengaluru, Karnataka 560008",
      ward: "Ward 42 (Indiranagar)",
      pincode: "560008",
      city: "Bangalore"
    },
    images: [
      {
        url: "https://images.unsplash.com/photo-1611284446314-60a58ac0deb9?auto=format&fit=crop&q=80&w=600",
        uploadedAt: new Date(Date.now() - 3 * 24 * 3600 * 1000).toISOString()
      }
    ],
    status: ReportStatus.OPEN,
    statusHistory: [
      {
        status: ReportStatus.OPEN,
        timestamp: new Date(Date.now() - 3 * 24 * 3600 * 1000).toISOString(),
        updatedBy: "user_citizen_1",
        updatedByName: "Ananya Iyer",
        note: "Report submitted."
      }
    ],
    upvotes: 42,
    votedUserIds: [],
    commentsCount: 0,
    viewsCount: 112,
    isVerified: false,
    createdAt: new Date(Date.now() - 3 * 24 * 3600 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 3 * 24 * 3600 * 1000).toISOString(),
    resolvedAt: null
  },
  {
    id: "report_3",
    reporterId: "user_citizen_1",
    reporterName: "Karan Malhotra",
    reporterPhoto: "https://api.dicebear.com/7.x/adventurer/svg?seed=Karan",
    anonymous: true,
    title: "Broken Streetlight on Marine Drive promenade",
    description: "Streetlight completely dead near the viewing deck. The pathway remains completely dark, posing safety concerns for runners and families walking after dark.",
    category: IssueCategory.STREETLIGHT,
    severity: IssueSeverity.MEDIUM,
    aiClassification: {
      category: IssueCategory.STREETLIGHT,
      confidence: 0.91,
      suggestedTitle: "Dead streetlight pole",
      suggestedDescription: "Non-functional light fixture in dark seaside promenade area",
      severityEstimate: IssueSeverity.MEDIUM,
      safetyRisk: false,
      severityReason: "Creates dark spots in public recreational walkways, potentially raising minor security risks."
    },
    location: {
      lat: 18.9431,
      lng: 72.8230,
      address: "Netaji Subhash Chandra Bose Road, Marine Drive, Mumbai, Maharashtra 400020",
      ward: "Ward 12 (Marine Lines)",
      pincode: "400020",
      city: "Mumbai"
    },
    images: [
      {
        url: "https://images.unsplash.com/photo-1509023464722-18d996393ca8?auto=format&fit=crop&q=80&w=600",
        uploadedAt: new Date(Date.now() - 10 * 24 * 3600 * 1000).toISOString()
      }
    ],
    status: ReportStatus.RESOLVED,
    statusHistory: [
      { status: ReportStatus.OPEN, timestamp: '2026-06-12T20:10:00', updatedBy: 'system', updatedByName: 'System', note: 'Report submitted' },
      { status: ReportStatus.ACKNOWLEDGED, timestamp: '2026-06-13T09:12:00', note: 'Assigned to Ward 12 Electrical Team', updatedBy: 'user_authority_1', updatedByName: 'BEST Municipal Team' },
      { status: ReportStatus.IN_PROGRESS, timestamp: '2026-06-13T14:40:00', note: 'Technicians sent with cherry picker truck.', updatedBy: 'user_authority_1', updatedByName: 'BEST Municipal Team' },
      { status: ReportStatus.RESOLVED, timestamp: '2026-06-14T11:00:00', note: 'LED bulb and broken fuse box replaced successfully. Light verified active.', updatedBy: 'user_authority_1', updatedByName: 'BEST Municipal Team' }
    ],
    upvotes: 29,
    votedUserIds: [],
    commentsCount: 1,
    viewsCount: 189,
    isVerified: true,
    createdAt: new Date('2026-06-12T20:10:00').toISOString(),
    updatedAt: new Date('2026-06-14T11:00:00').toISOString(),
    resolvedAt: new Date('2026-06-14T11:00:00').toISOString()
  },
  {
    id: 'demo_report_2',
    reporterId: 'user_2',
    reporterName: 'Amit Patel',
    reporterPhoto: '',
    anonymous: false,
    title: 'Severe Street Flooding after Monsoon Rain',
    description: 'Entire intersection waterlogged with up to 1 foot of stagnant water. Blocked storm drains preventing run-off.',
    category: IssueCategory.FLOODING,
    severity: IssueSeverity.CRITICAL,
    aiClassification: {
      category: IssueCategory.FLOODING,
      confidence: 0.98,
      suggestedTitle: "Severe street flooding",
      suggestedDescription: "Flooded asphalt road blocking vehicles",
      severityEstimate: IssueSeverity.CRITICAL,
      safetyRisk: true
    },
    location: {
      lat: 19.0760,
      lng: 72.8777,
      address: "Sion-Bandra Link Road, Mumbai, Maharashtra 400017",
      ward: "Ward 4 (Sion)",
      pincode: "400017",
      city: "Mumbai"
    },
    images: [
      {
        url: "https://images.unsplash.com/photo-1547683905-f686c993aae5?auto=format&fit=crop&q=80&w=600",
        uploadedAt: new Date(Date.now() - 1 * 24 * 3600 * 1000).toISOString()
      }
    ],
    status: ReportStatus.OPEN,
    statusHistory: [
      {
        status: ReportStatus.OPEN,
        timestamp: new Date(Date.now() - 1 * 24 * 3600 * 1000).toISOString(),
        updatedBy: "user_citizen_2",
        updatedByName: "Amit Patel",
        note: "Stagnant water blocking commuters on Sion road."
      }
    ],
    upvotes: 110,
    votedUserIds: [],
    commentsCount: 0,
    viewsCount: 302,
    isVerified: false,
    createdAt: new Date(Date.now() - 1 * 24 * 3600 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 1 * 24 * 3600 * 1000).toISOString(),
    resolvedAt: null
  }
];

const DEFAULT_COMMENTS: CommentEntry[] = [
  {
    id: "comment_1",
    reportId: "report_1",
    userId: "user_citizen_1",
    userName: "Rahul Sharma",
    userPhoto: "https://api.dicebear.com/7.x/adventurer/svg?seed=Rahul",
    userRole: "citizen",
    text: "Thanks, BBMP! I see the crew putting up barricades near the pothole. Safe riding is appreciated.",
    createdAt: new Date(Date.now() - 2 * 24 * 3600 * 1000).toISOString()
  },
  {
    id: "comment_2",
    reportId: "report_1",
    userId: "user_authority_1",
    userName: "BBMP Ward 42 Office",
    userPhoto: "https://api.dicebear.com/7.x/bottts/svg?seed=BBMP",
    userRole: "authority",
    text: "Barricades have been reinforced. We will run cold-mix patching tonight starting 11 PM to minimize traffic congestion.",
    createdAt: new Date(Date.now() - 1 * 24 * 3600 * 1000).toISOString()
  }
];

const initDb = () => {
  if (!fs.existsSync(DB_FILE)) {
    const initialDb: DatabaseSchema = {
      reports: SEEDED_REPORTS,
      comments: DEFAULT_COMMENTS,
      users: DEFAULT_USERS
    };
    fs.writeFileSync(DB_FILE, JSON.stringify(initialDb, null, 2));
    console.log("Database initialized and seeded.");
  }
};

initDb();

interface DatabaseSchema {
  reports: ReportDocument[];
  comments: CommentEntry[];
  users: UserProfile[];
}

// Helpers to load/write DB
const loadDatabase = (): DatabaseSchema => {
  if (!fs.existsSync(DB_FILE)) {
    initDb();
  }
  const fileContent = fs.readFileSync(DB_FILE, "utf-8");
  return JSON.parse(fileContent);
};

const saveDatabase = (data: DatabaseSchema) => {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
};

// Initialize Gemini Client
const getGeminiClient = (): GoogleGenAI | null => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.warn("GEMINI_API_KEY is not defined in environment variables. AI features will fallback to simulation.");
    return null;
  }
  return new GoogleGenAI({
    apiKey: apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      }
    }
  });
};

// --- API ROUTES ---

// Auth Session Check
app.get("/api/auth/session", (req, res) => {
  // Simple session check. Since we are in local development / single-user mode, 
  // we'll return the first user (Rahul) as default logged-in user if none is active.
  const db = loadDatabase();
  const citizenUser = db.users.find(u => u.role === "citizen") || db.users[0];
  res.json({ user: citizenUser });
});

// Login as specific role
app.post("/api/auth/login", (req, res) => {
  const { role, displayName, phone } = req.body;
  const db = loadDatabase();
  
  let user = db.users.find(u => u.role === role);
  
  if (!user) {
    // Create new profile
    const uid = `user_${Date.now()}`;
    user = {
      uid,
      displayName: displayName || (role === "authority" ? "Local Municipal Body" : "Citizen Reporter"),
      email: "",
      phone: phone || "+919999999999",
      photoURL: `https://api.dicebear.com/7.x/${role === "authority" ? "bottts" : "adventurer"}/svg?seed=${uid}`,
      role: role || "citizen",
      civicScore: role === "authority" ? 500 : 10,
      badges: role === "authority" ? ["resolver"] : ["first_report"],
      reportsCount: 0,
      resolvedCount: 0,
      city: "Bangalore",
      defaultWard: "Ward 42 (Indiranagar)",
      language: "en"
    };
    db.users.push(user);
    saveDatabase(db);
  }
  
  res.json({ user });
});

// Get reports
app.get("/api/reports", (req, res) => {
  const { status, category, search, reporterId } = req.query;
  const db = loadDatabase();
  let filtered = [...db.reports];

  if (status && status !== "all") {
    filtered = filtered.filter(r => r.status === status);
  }
  if (category && category !== "all") {
    filtered = filtered.filter(r => r.category === category);
  }
  if (reporterId) {
    filtered = filtered.filter(r => r.reporterId === reporterId);
  }
  if (search) {
    const s = String(search).toLowerCase();
    filtered = filtered.filter(r => 
      r.title.toLowerCase().includes(s) || 
      r.description.toLowerCase().includes(s) ||
      r.location.address.toLowerCase().includes(s)
    );
  }

  // Sort by newest
  filtered.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  res.json({ reports: filtered });
});

// Get single report with comments
app.get("/api/reports/:id", (req, res) => {
  const db = loadDatabase();
  const report = db.reports.find(r => r.id === req.params.id);
  
  if (!report) {
    return res.status(404).json({ error: "Report not found" });
  }

  // Increment views
  report.viewsCount = (report.viewsCount || 0) + 1;
  saveDatabase(db);

  // Fetch comments
  const comments = db.comments.filter(c => c.reportId === req.params.id);
  res.json({ report, comments });
});

// Vote/Upvote a report
app.post("/api/reports/:id/vote", (req, res) => {
  const { userId } = req.body;
  if (!userId) return res.status(400).json({ error: "userId is required" });

  const db = loadDatabase();
  const report = db.reports.find(r => r.id === req.params.id);
  
  if (!report) return res.status(404).json({ error: "Report not found" });

  if (!report.votedUserIds) {
    report.votedUserIds = [];
  }

  const hasVoted = report.votedUserIds.includes(userId);
  if (hasVoted) {
    // Unlike/Downvote
    report.votedUserIds = report.votedUserIds.filter(id => id !== userId);
    report.upvotes = Math.max(0, report.upvotes - 1);
  } else {
    // Like/Upvote
    report.votedUserIds.push(userId);
    report.upvotes += 1;
    
    // Increment civic score of reporter for community support
    const reporter = db.users.find(u => u.uid === report.reporterId);
    if (reporter) {
      reporter.civicScore += 2; // +2 civic score for upvotes received
    }
  }

  saveDatabase(db);
  res.json({ report });
});

// Create report
app.post("/api/reports", (req, res) => {
  const { 
    title, 
    description, 
    category, 
    severity, 
    location, 
    anonymous, 
    reporterId,
    reporterName,
    reporterPhoto,
    image, // base64 string
    aiClassification
  } = req.body;

  if (!title || !category || !location) {
    return res.status(400).json({ error: "Title, category, and location are required." });
  }

  const db = loadDatabase();
  const reportId = `report_${Date.now()}`;
  let imageUrl = "https://images.unsplash.com/photo-1594818379496-da1e345b0ebd?auto=format&fit=crop&q=80&w=600"; // Fallback image

  // Save base64 image if provided
  if (image && image.startsWith("data:image")) {
    try {
      const matches = image.match(/^data:([A-Za-z-+\/]+);base64,(.+)$/);
      if (matches && matches.length === 3) {
        const fileType = matches[1];
        const ext = fileType.split("/")[1] || "jpg";
        const buffer = Buffer.from(matches[2], "base64");
        const fileName = `${reportId}.${ext}`;
        const filePath = path.join(UPLOADS_DIR, fileName);
        
        fs.writeFileSync(filePath, buffer);
        imageUrl = `/uploads/${fileName}`;
      }
    } catch (err) {
      console.error("Error saving image filesystem: ", err);
    }
  }

  const newReport: ReportDocument = {
    id: reportId,
    reporterId: reporterId || "anonymous",
    reporterName: reporterName || "Citizen Reporter",
    reporterPhoto: reporterPhoto || "",
    anonymous: !!anonymous,
    title,
    description: description || "",
    category,
    severity,
    aiClassification: aiClassification || null,
    location,
    images: [{ url: imageUrl, uploadedAt: new Date().toISOString() }],
    status: ReportStatus.OPEN,
    statusHistory: [
      {
        status: ReportStatus.OPEN,
        timestamp: new Date().toISOString(),
        updatedBy: reporterId || "system",
        updatedByName: reporterName || "System",
        note: "Report registered in system."
      }
    ],
    upvotes: 0,
    votedUserIds: [],
    commentsCount: 0,
    viewsCount: 0,
    isVerified: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    resolvedAt: null
  };

  db.reports.push(newReport);

  // Update user stats
  const user = db.users.find(u => u.uid === reporterId);
  if (user) {
    user.reportsCount += 1;
    user.civicScore += 10; // +10 civic score for reporting an issue
    // Check for badges
    if (user.reportsCount >= 10 && !user.badges.includes("10_reports")) {
      user.badges.push("10_reports");
      user.civicScore += 50;
    } else if (user.reportsCount >= 5 && !user.badges.includes("5_reports")) {
      user.badges.push("5_reports");
      user.civicScore += 20;
    } else if (user.reportsCount >= 1 && !user.badges.includes("first_report")) {
      user.badges.push("first_report");
    }
  }

  saveDatabase(db);
  res.json({ report: newReport });
});

// Update report status (Authority tool)
app.post("/api/reports/:id/status", (req, res) => {
  const { status, note, authorityId, authorityName } = req.body;
  if (!status) return res.status(400).json({ error: "Status is required." });

  const db = loadDatabase();
  const report = db.reports.find(r => r.id === req.params.id);

  if (!report) return res.status(404).json({ error: "Report not found." });

  const timelineEntry: StatusTimelineEntry = {
    status,
    timestamp: new Date().toISOString(),
    updatedBy: authorityId || "authority",
    updatedByName: authorityName || "Authority Office",
    note: note || `Status updated to ${status}.`
  };

  report.status = status;
  if (!report.statusHistory) {
    report.statusHistory = [];
  }
  report.statusHistory.push(timelineEntry);
  report.updatedAt = new Date().toISOString();

  if (status === ReportStatus.RESOLVED) {
    report.resolvedAt = new Date().toISOString();
    report.isVerified = true;

    // Award citizen who reported this +25 civic score
    const reporter = db.users.find(u => u.uid === report.reporterId);
    if (reporter) {
      reporter.resolvedCount += 1;
      reporter.civicScore += 25; // Massive reward for helping fix community!
    }
  }

  saveDatabase(db);
  res.json({ report });
});

// Add comment
app.post("/api/reports/:id/comments", (req, res) => {
  const { userId, userName, userPhoto, userRole, text } = req.body;
  if (!text) return res.status(400).json({ error: "Comment text is required." });

  const db = loadDatabase();
  const report = db.reports.find(r => r.id === req.params.id);

  if (!report) return res.status(404).json({ error: "Report not found." });

  const newComment: CommentEntry = {
    id: `comment_${Date.now()}`,
    reportId: req.params.id,
    userId: userId || "anonymous",
    userName: userName || "Anonymous Citizen",
    userPhoto: userPhoto || "",
    userRole: userRole || "citizen",
    text,
    createdAt: new Date().toISOString()
  };

  db.comments.push(newComment);
  report.commentsCount = (report.commentsCount || 0) + 1;

  saveDatabase(db);
  res.json({ comment: newComment, commentsCount: report.commentsCount });
});

// Analytics aggregation
app.get("/api/analytics", (req, res) => {
  const db = loadDatabase();
  const reports = db.reports;

  const totalReports = reports.length;
  const openReports = reports.filter(r => r.status === ReportStatus.OPEN).length;
  const resolvedReports = reports.filter(r => r.status === ReportStatus.RESOLVED).length;
  const inProgressReports = reports.filter(r => r.status === ReportStatus.IN_PROGRESS).length;

  // Category stats
  const categoryStats: Record<string, number> = {};
  Object.values(IssueCategory).forEach(cat => {
    categoryStats[cat] = reports.filter(r => r.category === cat).length;
  });

  // Calculate average resolution days
  const resolvedList = reports.filter(r => r.resolvedAt);
  let totalResolutionTime = 0;
  resolvedList.forEach(r => {
    const created = new Date(r.createdAt).getTime();
    const resolved = new Date(r.resolvedAt!).getTime();
    totalResolutionTime += (resolved - created);
  });
  const avgResolutionDays = resolvedList.length > 0 
    ? parseFloat((totalResolutionTime / (1000 * 60 * 60 * 24) / resolvedList.length).toFixed(1))
    : 3.5; // realistic standard fallback

  // Generate real daily trend data (last 7 days)
  const dailyTrend: { date: string; count: number }[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dateStr = d.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
    const count = reports.filter(r => {
      const repDate = new Date(r.createdAt);
      return repDate.getDate() === d.getDate() && repDate.getMonth() === d.getMonth();
    }).length;
    dailyTrend.push({ date: dateStr, count });
  }

  // Hotspots (only valid pinned reports with lat, lng)
  const hotspots = reports
    .filter(r => r.location && r.location.lat)
    .map(r => ({
      lat: r.location.lat,
      lng: r.location.lng,
      intensity: r.severity === IssueSeverity.CRITICAL ? 1.0 : r.severity === IssueSeverity.HIGH ? 0.7 : 0.4
    }));

  res.json({
    totalReports,
    openReports,
    resolvedReports,
    inProgressReports,
    avgResolutionDays,
    categoryStats,
    dailyTrend,
    hotspots
  });
});

// Gemini Vision Image Classification route
app.post("/api/ai/classify", async (req, res) => {
  const { imageBase64 } = req.body;
  if (!imageBase64) {
    return res.status(400).json({ error: "imageBase64 is required." });
  }

  const ai = getGeminiClient();

  if (!ai) {
    // Simulation fallback if API key is missing
    console.log("Simulating Gemini vision response...");
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Return a smart simulation based on chance or mock triggers
    return res.json({
      category: IssueCategory.POTHOLE,
      confidence: 0.95,
      suggestedTitle: "Severe waterlogged road crater",
      suggestedDescription: "A large, active road pothole filled with rainwater, presenting structural danger to passing commuters.",
      severityEstimate: IssueSeverity.CRITICAL,
      safetyRisk: true,
      severityReason: "Simulated AI result: Heavy road deterioration causing direct traffic disruption."
    });
  }

  try {
    // Strip headers if any
    const base64Data = imageBase64.replace(/^data:image\/\w+;base64,/, "");

    const prompt = `You are a senior civic AI inspector for "FixMyStreet India". 
Analyze this image of a civic infrastructure issue in India and classify it accurately.

You MUST respond strictly with a valid JSON block complying exactly with this JSON Schema:
{
  "category": "pothole" | "garbage" | "streetlight" | "flooding" | "road_damage" | "sewage" | "encroachment" | "other",
  "confidence": number between 0 and 1,
  "suggestedTitle": "brief descriptive title (max 50 chars)",
  "suggestedDescription": "1-2 sentence descriptive suggestion of what needs fixing",
  "severityEstimate": "low" | "medium" | "high" | "critical",
  "safetyRisk": boolean (true if it represents immediate danger, like deep road holes, open wires, massive water pooling),
  "severityReason": "brief explanation of why this severity was selected"
}

Do NOT include any markdown code blocks, backticks, or prefix text. Respond with pure raw JSON only.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: [
        {
          inlineData: {
            mimeType: "image/jpeg",
            data: base64Data
          }
        },
        prompt
      ],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            category: { type: Type.STRING, description: "pothole, garbage, streetlight, flooding, road_damage, sewage, encroachment, or other" },
            confidence: { type: Type.NUMBER },
            suggestedTitle: { type: Type.STRING },
            suggestedDescription: { type: Type.STRING },
            severityEstimate: { type: Type.STRING },
            safetyRisk: { type: Type.BOOLEAN },
            severityReason: { type: Type.STRING }
          },
          required: ["category", "confidence", "suggestedTitle", "suggestedDescription", "severityEstimate", "safetyRisk"]
        }
      }
    });

    const resultText = response.text || "";
    console.log("Raw Gemini vision result:", resultText);
    
    const parsed = JSON.parse(resultText.trim());
    res.json(parsed);

  } catch (error) {
    console.error("Gemini classification failed:", error);
    res.status(500).json({ error: "Gemini vision classification failed.", details: error instanceof Error ? error.message : String(error) });
  }
});

// Setup Vite Dev middleware or Static prod files
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res, next) => {
      if (req.path.startsWith("/api") || req.path.startsWith("/uploads")) {
        return next();
      }
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`FixMyStreet India Server listening on http://localhost:${PORT}`);
  });
}

startServer();
