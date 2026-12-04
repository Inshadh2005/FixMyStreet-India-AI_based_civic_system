import React, { useState, useEffect } from "react";
import { useApp } from "../store/AppContext";
import { TRANSLATIONS } from "../utils/translations";
import { fetchReports, voteReport } from "../services/api";
import { ReportDocument } from "../types";
import { Search, Trophy, TrendingUp, HelpCircle } from "lucide-react";
import ReportCard from "../components/reports/ReportCard";
import Spinner from "../components/common/Spinner";

export default function Home() {
  const { user, language, refreshUser } = useApp();
  const t = TRANSLATIONS[language];

  const [reports, setReports] = useState<ReportDocument[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");

  const loadReports = async () => {
    setLoading(true);
    try {
      const res = await fetchReports({
        status: statusFilter,
        search: searchTerm || undefined,
      });
      setReports(res.reports);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReports();
  }, [statusFilter, searchTerm]);

  const handleVote = async (reportId: string) => {
    if (!user) return;
    try {
      // Optimistic UI update
      setReports(prev => 
        prev.map(r => {
          if (r.id === reportId) {
            const hasVoted = r.votedUserIds?.includes(user.uid);
            return {
              ...r,
              upvotes: hasVoted ? Math.max(0, r.upvotes - 1) : r.upvotes + 1,
              votedUserIds: hasVoted 
                ? r.votedUserIds.filter(id => id !== user.uid)
                : [...(r.votedUserIds || []), user.uid]
            };
          }
          return r;
        })
      );
      await voteReport(reportId, user.uid);
      await refreshUser(); // refresh civic scores
    } catch (err) {
      console.error(err);
    }
  };

  const statusPills = [
    { id: "all", label: t.all },
    { id: "open", label: `🔴 ${t.open}` },
    { id: "in_progress", label: `🟡 ${t.inProgress}` },
    { id: "resolved", label: `🟢 ${t.resolved}` },
  ];

  return (
    <div className="min-h-screen bg-slate-50 pb-24" id="home-feed-view">
      {/* Header banner */}
      <header className="bg-white border-b border-gray-150 sticky top-0 z-30 px-4 py-4 shadow-sm">
        <div className="flex items-center justify-between max-w-lg mx-auto">
          <div>
            <h1 className="text-xl font-black text-gray-900 flex items-center gap-1.5">
              <span>🏗️</span> {t.appName}
            </h1>
            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider mt-0.5">
              Citizen Accountability Platform
            </p>
          </div>
          {user && user.role === "authority" && (
            <span className="bg-orange-100 text-orange-800 text-[10px] px-2.5 py-1 rounded-xl font-black uppercase tracking-wider">
              Desk Active
            </span>
          )}
        </div>
      </header>

      <div className="max-w-lg mx-auto px-4 mt-4 space-y-4">
        {/* Civic Score summary banner (Citizen) */}
        {user && user.role === "citizen" && (
          <div className="bg-gradient-to-br from-orange-500 to-amber-500 text-white rounded-3xl p-5 shadow-lg shadow-orange-150 flex items-center justify-between relative overflow-hidden animate-slide-up">
            <div className="z-10 flex flex-col">
              <span className="text-xs font-bold text-white/80 uppercase tracking-widest">{t.civicScore}</span>
              <span className="text-4xl font-black tracking-tight mt-1">{user.civicScore}</span>
              <span className="text-[10px] font-bold bg-white/20 px-2 py-0.5 rounded-md mt-2 w-max uppercase tracking-wider">
                Level {Math.floor(user.civicScore / 100) + 1}
              </span>
            </div>
            <div className="z-10 text-right flex flex-col items-end">
              <span className="text-xs font-bold text-white/80 uppercase tracking-widest">{t.reportsFiled}</span>
              <span className="text-3xl font-black tracking-tight mt-1">{user.reportsCount}</span>
              <div className="flex items-center gap-1 text-[10px] font-bold text-orange-100 mt-2">
                <TrendingUp size={12} />
                <span>+10 per report</span>
              </div>
            </div>
            {/* Background trophy icon */}
            <div className="absolute right-[-10px] bottom-[-10px] opacity-10 text-white rotate-12">
              <Trophy size={110} className="stroke-[3]" />
            </div>
          </div>
        )}

        {/* Quick Search */}
        <div className="relative" id="search-box">
          <Search className="absolute left-4 top-3.5 text-gray-400" size={18} />
          <input
            type="text"
            id="search-input"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder={t.searchPlaceholder}
            className="w-full bg-white border border-gray-200 pl-11 pr-4 py-3.5 rounded-2xl outline-none text-sm transition-all focus:border-orange-500 shadow-sm font-medium"
          />
        </div>

        {/* Filters pills */}
        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none" id="status-filters-pills">
          {statusPills.map(pill => (
            <button
              key={pill.id}
              onClick={() => setStatusFilter(pill.id)}
              id={`filter-pill-${pill.id}`}
              className={`px-4 py-2.5 rounded-full text-xs font-bold whitespace-nowrap border transition-all ${
                statusFilter === pill.id
                  ? "bg-orange-500 border-orange-500 text-white shadow-md shadow-orange-100"
                  : "bg-white border-gray-200 text-gray-500 hover:text-gray-700"
              }`}
            >
              {pill.label}
            </button>
          ))}
        </div>

        {/* Feed List */}
        <div className="space-y-4" id="reports-feed-list">
          {loading ? (
            <div className="py-12">
              <Spinner size="lg" />
            </div>
          ) : reports.length === 0 ? (
            <div className="bg-white rounded-3xl p-8 border border-gray-100 text-center space-y-3">
              <div className="text-4xl">📭</div>
              <h3 className="font-bold text-gray-800 text-sm">No reports matches</h3>
              <p className="text-xs text-gray-400 max-w-xs mx-auto">
                No civic complaints are currently reported in this status or area filter. Be the first to report!
              </p>
            </div>
          ) : (
            reports.map(report => (
              <div key={report.id}>
                <ReportCard 
                  report={report} 
                  onVoteClick={(e) => {
                    e.preventDefault();
                    handleVote(report.id);
                  }}
                  currentUserId={user?.uid}
                />
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
