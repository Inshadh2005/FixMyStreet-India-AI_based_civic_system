import React, { useState, useEffect } from "react";
import { fetchAnalytics } from "../services/api";
import { TRANSLATIONS } from "../utils/translations";
import { useApp } from "../store/AppContext";
import { getCategoryEmoji, getCategoryLabel } from "../utils/helpers";
import ReportMap from "../components/maps/ReportMap";
import Spinner from "../components/common/Spinner";
import { BarChart3, Clock, CheckCircle2, AlertTriangle, Layers } from "lucide-react";
import { IssueSeverity, ReportStatus } from "../types";

interface AnalyticsData {
  totalReports: number;
  openReports: number;
  resolvedReports: number;
  inProgressReports: number;
  avgResolutionDays: number;
  categoryStats: Record<string, number>;
  dailyTrend: { date: string; count: number }[];
  hotspots: { lat: number; lng: number; intensity: number }[];
}

export default function Analytics() {
  const { language } = useApp();
  const t = TRANSLATIONS[language];

  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  const loadAnalyticsData = async () => {
    try {
      const res = await fetchAnalytics();
      setData(res as any);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAnalyticsData();
  }, []);

  if (loading || !data) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Spinner size="lg" />
      </div>
    );
  }

  // Calculate highest count for trend styling
  const maxTrendCount = Math.max(...data.dailyTrend.map(d => d.count), 1);

  return (
    <div className="min-h-screen bg-slate-50 pb-24 animate-fade-in" id="analytics-statistics-page">
      {/* Header bar */}
      <header className="bg-white border-b border-gray-150 sticky top-0 z-30 px-4 py-4 shadow-sm">
        <div className="max-w-lg mx-auto">
          <h1 className="text-xl font-black text-gray-900 flex items-center gap-1.5">
            <span>📊</span> {t.appName} {t.stats}
          </h1>
          <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider mt-0.5">
            City Infrastructure Diagnostic Metrics
          </p>
        </div>
      </header>

      <div className="max-w-lg mx-auto px-4 mt-4 space-y-4">
        {/* Core numbers cards */}
        <div className="grid grid-cols-2 gap-3" id="analytics-summary-cards">
          {/* Card 1: Total complaints */}
          <div className="bg-white border border-gray-100 rounded-3xl p-4 shadow-sm flex items-center gap-3">
            <div className="bg-orange-100 text-orange-600 p-2.5 rounded-2xl shrink-0">
              <BarChart3 size={18} className="stroke-[2.5]" />
            </div>
            <div>
              <span className="text-[9px] font-bold text-gray-400 uppercase tracking-wider block">Total Reports</span>
              <p className="text-xl font-black text-gray-800 mt-0.5">{data.totalReports}</p>
            </div>
          </div>

          {/* Card 2: Avg Days */}
          <div className="bg-white border border-gray-100 rounded-3xl p-4 shadow-sm flex items-center gap-3">
            <div className="bg-blue-100 text-blue-600 p-2.5 rounded-2xl shrink-0">
              <Clock size={18} className="stroke-[2.5]" />
            </div>
            <div>
              <span className="text-[9px] font-bold text-gray-400 uppercase tracking-wider block">{t.averageDays}</span>
              <p className="text-xl font-black text-gray-800 mt-0.5">{data.avgResolutionDays} Days</p>
            </div>
          </div>

          {/* Card 3: Resolved */}
          <div className="bg-green-50 border border-green-100 rounded-3xl p-4 shadow-sm flex items-center gap-3">
            <div className="bg-green-500 text-white p-2.5 rounded-2xl shrink-0">
              <CheckCircle2 size={18} className="stroke-[2.5]" />
            </div>
            <div>
              <span className="text-[9px] font-bold text-green-700/80 uppercase tracking-wider block">{t.resolved}</span>
              <p className="text-xl font-black text-green-800 mt-0.5">
                {data.resolvedReports} ({Math.round((data.resolvedReports / (data.totalReports || 1)) * 100)}%)
              </p>
            </div>
          </div>

          {/* Card 4: Open */}
          <div className="bg-red-50 border border-red-100 rounded-3xl p-4 shadow-sm flex items-center gap-3">
            <div className="bg-red-500 text-white p-2.5 rounded-2xl shrink-0">
              <AlertTriangle size={18} className="stroke-[2.5]" />
            </div>
            <div>
              <span className="text-[9px] font-bold text-red-700/80 uppercase tracking-wider block">{t.open}</span>
              <p className="text-xl font-black text-red-800 mt-0.5">
                {data.openReports} ({Math.round((data.openReports / (data.totalReports || 1)) * 100)}%)
              </p>
            </div>
          </div>
        </div>

        {/* Category Breakdown Progress Bar meters */}
        <div className="bg-white rounded-3xl p-5 border border-gray-100 shadow-sm space-y-3">
          <h3 className="font-extrabold text-gray-800 text-sm tracking-tight border-b border-gray-50 pb-2">
            🏷️ Category Distribution
          </h3>

          <div className="space-y-3 pt-1">
            {Object.entries(data.categoryStats).map(([cat, count]) => {
              const countNum = Number(count);
              const pct = data.totalReports > 0 ? (countNum / data.totalReports) * 100 : 0;
              return (
                <div key={cat} className="space-y-1">
                  <div className="flex items-center justify-between text-xs font-semibold text-gray-700">
                    <span className="flex items-center gap-1.5 capitalize">
                      <span>{getCategoryEmoji(cat as any)}</span>
                      <span>{getCategoryLabel(cat as any)}</span>
                    </span>
                    <span className="text-gray-500 font-bold">{count} ({Math.round(pct)}%)</span>
                  </div>
                  <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-orange-500 rounded-full"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Hotspot severity heatmap */}
        <div className="bg-white rounded-3xl p-5 border border-gray-100 shadow-sm space-y-3 relative z-10" id="hotspots-map-card">
          <h3 className="font-extrabold text-gray-800 text-sm tracking-tight border-b border-gray-50 pb-2">
            🔥 {t.hotspots}
          </h3>
          <p className="text-[10px] text-gray-400 font-semibold leading-relaxed -mt-2">
            Real-time concentration mapping. Bigger circles designate Critical or High-severity complaints piling up in specific wards.
          </p>

          <ReportMap 
            reports={data.hotspots.map((h, idx) => ({
              id: `hot-${idx}`,
              location: { lat: h.lat, lng: h.lng, address: "Hotspot area", ward: "Ward", pincode: "560001", city: "Bangalore" },
              category: "pothole" as any,
              severity: h.intensity === 1.0 ? IssueSeverity.CRITICAL : h.intensity === 0.7 ? IssueSeverity.HIGH : IssueSeverity.MEDIUM,
              status: ReportStatus.OPEN,
              images: [],
              title: "Hotspot Location",
              description: "",
              aiClassification: null,
              statusHistory: [],
              upvotes: 0,
              votedUserIds: [],
              commentsCount: 0,
              viewsCount: 0,
              isVerified: false,
              createdAt: "",
              updatedAt: "",
              resolvedAt: null
            }))}
            height="300px"
            viewMode="heatmap"
          />
        </div>

        {/* CSS-based daily bar trend chart */}
        <div className="bg-white rounded-3xl p-5 border border-gray-100 shadow-sm space-y-4">
          <h3 className="font-extrabold text-gray-800 text-sm tracking-tight border-b border-gray-50 pb-2">
            📈 Daily Report Submission Trend
          </h3>

          <div className="h-40 flex items-end gap-3 justify-around pt-4 pb-2 px-2" id="daily-bar-trend-chart">
            {data.dailyTrend.map((day, idx) => {
              const heightPct = (day.count / maxTrendCount) * 100;
              return (
                <div key={idx} className="flex-1 flex flex-col items-center gap-2 group h-full justify-end">
                  <div className="text-[10px] font-bold text-gray-500 opacity-0 group-hover:opacity-100 transition-opacity -mb-1 bg-slate-800 text-white px-1.5 py-0.5 rounded shadow">
                    {day.count}
                  </div>
                  <div
                    className="w-full bg-gradient-to-t from-orange-400 to-amber-500 rounded-t-lg transition-all duration-500 shadow-sm group-hover:from-orange-500 group-hover:to-orange-600"
                    style={{ height: `${Math.max(heightPct, 6)}%` }}
                  />
                  <span className="text-[9px] font-bold text-gray-400 uppercase tracking-tight text-center">
                    {day.date}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
