import React, { useState, useEffect } from "react";
import { fetchReports } from "../services/api";
import { ReportDocument, IssueCategory } from "../types";
import { TRANSLATIONS } from "../utils/translations";
import { useApp } from "../store/AppContext";
import { getCategoryEmoji, getCategoryLabel } from "../utils/helpers";
import { Map, Flame, List, HelpCircle, Layers } from "lucide-react";
import ReportMap from "../components/maps/ReportMap";
import Spinner from "../components/common/Spinner";

export default function Explore() {
  const { language } = useApp();
  const t = TRANSLATIONS[language];

  const [reports, setReports] = useState<ReportDocument[]>([]);
  const [loading, setLoading] = useState(true);
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [viewType, setViewMode] = useState<"markers" | "heatmap">("markers");

  const loadExploreReports = async () => {
    setLoading(true);
    try {
      const res = await fetchReports({
        category: categoryFilter === "all" ? undefined : categoryFilter
      });
      setReports(res.reports);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadExploreReports();
  }, [categoryFilter]);

  const categories = ["all", ...Object.values(IssueCategory)];

  return (
    <div className="min-h-screen bg-slate-50 pb-24" id="explore-view-page">
      {/* Header bar */}
      <header className="bg-white border-b border-gray-150 sticky top-0 z-30 px-4 py-4 shadow-sm">
        <div className="flex items-center justify-between max-w-lg mx-auto flex-wrap gap-2">
          <h1 className="text-xl font-black text-gray-900 flex items-center gap-1.5">
            <span>🗺️</span> {t.explore}
          </h1>
          
          {/* View Toggles */}
          <div className="flex bg-gray-100 rounded-xl p-0.5 border border-gray-200">
            <button
              onClick={() => setViewMode("markers")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                viewType === "markers"
                  ? "bg-white text-gray-800 shadow-sm"
                  : "text-gray-400 hover:text-gray-600"
              }`}
            >
              <Map size={13} />
              <span>Pins</span>
            </button>
            <button
              onClick={() => setViewMode("heatmap")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                viewType === "heatmap"
                  ? "bg-orange-500 text-white shadow-sm"
                  : "text-gray-400 hover:text-gray-600"
              }`}
            >
              <Flame size={13} />
              <span>Heat</span>
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-lg mx-auto px-4 mt-4 space-y-4">
        {/* Horizontal Category selector pills */}
        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none" id="category-pills">
          {categories.map(cat => {
            const isAll = cat === "all";
            const emoji = isAll ? "🌐" : getCategoryEmoji(cat as IssueCategory);
            const label = isAll ? t.all : getCategoryLabel(cat as IssueCategory);
            const isSelected = categoryFilter === cat;

            return (
              <button
                key={cat}
                onClick={() => setCategoryFilter(cat)}
                className={`px-3 py-2 rounded-full text-xs font-bold border flex items-center gap-1.5 whitespace-nowrap transition-all ${
                  isSelected
                    ? "bg-orange-500 border-orange-500 text-white shadow-md shadow-orange-100"
                    : "bg-white border-gray-200 text-gray-500 hover:text-gray-700"
                }`}
              >
                <span>{emoji}</span>
                <span>{label}</span>
              </button>
            );
          })}
        </div>

        {/* Leaflet Map Area */}
        {loading ? (
          <div className="bg-white rounded-2xl h-[60vh] flex items-center justify-center border border-gray-150">
            <Spinner size="lg" />
          </div>
        ) : (
          <div className="animate-fade-in relative z-10" id="explore-map-container">
            <ReportMap 
              reports={reports} 
              height="62vh" 
              viewMode={viewType}
            />

            {/* Quick Floating Map stats */}
            <div className="absolute top-3 left-3 bg-white/90 backdrop-blur z-20 px-3 py-1.5 rounded-xl border border-gray-200 shadow-md text-[10px] font-bold text-gray-700 flex items-center gap-1.5">
              <Layers size={11} className="text-orange-500" />
              <span>Showing {reports.length} Reports</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
