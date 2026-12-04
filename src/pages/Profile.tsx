import React, { useState } from "react";
import { useApp } from "../store/AppContext";
import { TRANSLATIONS } from "../utils/translations";
import { 
  Trophy, Settings, ShieldCheck, HelpCircle, 
  Languages, LogOut, CheckCircle2, Award 
} from "lucide-react";

interface BadgeConfig {
  id: string;
  emoji: string;
  label: string;
  desc: string;
}

export default function Profile() {
  const { user, language, setLanguage, logout, login } = useApp();
  const t = TRANSLATIONS[language];

  const badgesList: BadgeConfig[] = [
    { id: "first_report", emoji: "🎯", label: "First Report", desc: "Submitted your first civic report" },
    { id: "5_reports", emoji: "⭐", label: "Active Citizen", desc: "Submitted 5 complaints" },
    { id: "10_reports", emoji: "🌟", label: "Community Voice", desc: "Submitted 10 complaints" },
    { id: "verified_citizen", emoji: "✅", label: "Verified Profile", desc: "ID verified by municipal body" },
    { id: "community_hero", emoji: "🦸", label: "Community Hero", desc: "Earned 50+ upvotes on active complaints" },
    { id: "resolver", emoji: "🔧", label: "Resolver Desk", desc: "Helped resolve 3+ civic issues" },
    { id: "pothole_patrol", emoji: "🧹", label: "Road Patrol", desc: "Reported 3+ potholes or road damages" },
    { id: "clean_street", emoji: "♻️", label: "Clean Street", desc: "Resolved sanitation issues" },
    { id: "pioneer", emoji: "🚀", label: "System Pioneer", desc: "Beta participant in Vibe2Ship 2026" },
    { id: "ward_champ", emoji: "🏆", label: "Ward Champion", desc: "Acquired 300+ Civic Score" },
  ];

  const getRankTier = (score: number) => {
    if (score < 100) return { title: "Newcomer", gradient: "from-slate-400 to-slate-500", min: 0, max: 100 };
    if (score < 300) return { title: "Active Citizen", gradient: "from-blue-500 to-indigo-600", min: 100, max: 300 };
    if (score < 600) return { title: "Community Voice", gradient: "from-emerald-500 to-teal-600", min: 300, max: 600 };
    if (score < 1000) return { title: "Civic Champion", gradient: "from-orange-500 to-amber-600", min: 600, max: 1000 };
    return { title: "Legendary Veteran", gradient: "from-purple-600 to-fuchsia-600", min: 1000, max: 10000 };
  };

  if (!user) return null;

  const tier = getRankTier(user.civicScore || 0);
  const nextTarget = tier.max;
  const prevTarget = tier.min;
  const progressPct = ((user.civicScore - prevTarget) / (nextTarget - prevTarget)) * 100;

  return (
    <div className="min-h-screen bg-slate-50 pb-24 animate-fade-in" id="profile-dashboard-screen">
      {/* Header bar */}
      <header className="bg-white border-b border-gray-150 sticky top-0 z-30 px-4 py-4 shadow-sm">
        <div className="max-w-lg mx-auto flex items-center justify-between">
          <h1 className="text-xl font-black text-gray-900 flex items-center gap-1.5">
            <span>👤</span> {t.profile}
          </h1>
          <div className="bg-gray-100 p-1.5 rounded-xl border border-gray-200">
            <Award size={16} className="text-orange-500 stroke-[2.5]" />
          </div>
        </div>
      </header>

      <div className="max-w-lg mx-auto px-4 mt-4 space-y-4">
        {/* User Card */}
        <div className="bg-white rounded-3xl p-5 border border-gray-100 shadow-sm flex items-center gap-4">
          <img
            src={user.photoURL || "https://api.dicebear.com/7.x/adventurer/svg?seed=Default"}
            className="w-16 h-16 rounded-full border-2 border-orange-100 shadow-inner"
            alt="profile-avatar"
            referrerPolicy="no-referrer"
          />
          <div className="flex-1 min-w-0">
            <h2 className="text-lg font-black text-gray-800 truncate leading-tight">
              {user.displayName}
            </h2>
            <p className="text-xs text-gray-400 font-semibold truncate mt-0.5">
              {user.phone || "No phone linked"}
            </p>
            <span className="inline-block bg-orange-100 text-orange-800 text-[9px] font-black uppercase px-2 py-0.5 rounded-md mt-1.5 tracking-wider">
              {user.role} Account
            </span>
          </div>
        </div>

        {/* Civic Score Progressive Meter */}
        {user.role === "citizen" && (
          <div className={`bg-gradient-to-br ${tier.gradient} text-white rounded-3xl p-5 shadow-lg shadow-indigo-100 space-y-4`}>
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <span className="text-xs font-bold text-white/80 uppercase tracking-widest">{t.civicScore}</span>
                <p className="text-4xl font-black tracking-tight">{user.civicScore}</p>
              </div>
              <Trophy size={42} className="text-white/35 shrink-0 rotate-12" />
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-wider text-white/90">
                <span>{tier.title}</span>
                <span>Next rank: {nextTarget} pts</span>
              </div>
              
              {/* Progress bar */}
              <div className="h-2 w-full bg-white/20 rounded-full overflow-hidden">
                <div
                  className="h-full bg-white rounded-full transition-all duration-700"
                  style={{ width: `${Math.min(progressPct, 100)}%` }}
                />
              </div>
            </div>
          </div>
        )}

        {/* Score points instructions checklist */}
        {user.role === "citizen" && (
          <div className="bg-white rounded-3xl p-5 border border-gray-100 shadow-sm space-y-3">
            <h3 className="font-extrabold text-gray-800 text-sm tracking-tight border-b border-gray-50 pb-2">
              🏆 {t.howToEarnPoints}
            </h3>
            <ul className="text-xs text-gray-500 font-semibold space-y-2">
              <li className="flex items-center justify-between">
                <span>📸 File a new detailed report</span>
                <span className="text-green-600 font-bold">+10 points</span>
              </li>
              <li className="flex items-center justify-between">
                <span>👍 Get upvote on your complaint</span>
                <span className="text-green-600 font-bold">+2 points</span>
              </li>
              <li className="flex items-center justify-between">
                <span>✅ Municipal officer resolves your issue</span>
                <span className="text-green-600 font-bold">+25 points</span>
              </li>
            </ul>
          </div>
        )}

        {/* Badges Grid Collection */}
        {user.role === "citizen" && (
          <div className="bg-white rounded-3xl p-5 border border-gray-100 shadow-sm space-y-4">
            <h3 className="font-extrabold text-gray-800 text-sm tracking-tight border-b border-gray-50 pb-2">
              🏅 {t.badges}
            </h3>

            <div className="grid grid-cols-5 gap-3" id="badges-interactive-grid">
              {badgesList.map((badge) => {
                const isEarned = user.badges?.includes(badge.id) || badge.id === "pioneer"; // Pioneer default beta participant
                
                return (
                  <div
                    key={badge.id}
                    title={`${badge.label}: ${badge.desc}`}
                    id={`badge-cell-${badge.id}`}
                    className={`flex flex-col items-center justify-center p-2.5 rounded-2xl border transition-all ${
                      isEarned 
                        ? "bg-orange-50 border-orange-200 shadow-sm text-gray-800 scale-105" 
                        : "bg-gray-50/50 border-gray-100 opacity-30 text-gray-400"
                    }`}
                  >
                    <span className="text-2xl mb-1 filter drop-shadow-sm">{badge.emoji}</span>
                    <span className="text-[8px] font-black text-center uppercase tracking-tight line-clamp-1 leading-none">
                      {badge.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* DEMO/TESTER ROLE SWITCHER TABS */}
        <div className="bg-white rounded-3xl p-5 border border-gray-100 shadow-sm space-y-3">
          <h3 className="font-extrabold text-gray-800 text-xs uppercase tracking-wider block border-b border-gray-50 pb-1.5">
            ⚙️ Demo Sandbox Console
          </h3>
          <p className="text-[10px] text-gray-400 font-semibold leading-relaxed">
            Transition account roles to simulate active municipal actions or test the citizen gamification score system!
          </p>
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => login("citizen")}
              className={`py-2 rounded-xl text-[10px] font-black uppercase tracking-wider border ${
                user.role === "citizen" 
                  ? "bg-slate-800 text-white border-slate-800" 
                  : "bg-white border-gray-200 text-gray-500"
              }`}
            >
              Citizen Account
            </button>
            <button
              onClick={() => login("authority")}
              className={`py-2 rounded-xl text-[10px] font-black uppercase tracking-wider border ${
                user.role === "authority" 
                  ? "bg-orange-500 text-white border-orange-500 shadow-sm" 
                  : "bg-white border-gray-200 text-gray-500"
              }`}
            >
              Authority Desk
            </button>
          </div>
        </div>

        {/* Settings options list */}
        <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden divide-y divide-gray-50" id="settings-pannel">
          {/* Language toggle */}
          <div className="flex items-center justify-between p-4 text-xs font-semibold text-gray-700">
            <span className="flex items-center gap-2">
              <Languages size={15} className="text-gray-400" />
              <span>{t.switchLanguage}</span>
            </span>
            <div className="flex bg-gray-100 rounded-lg p-0.5 border border-gray-150">
              <button
                onClick={() => setLanguage("en")}
                className={`px-3 py-1 rounded-md text-[10px] font-bold ${
                  language === "en" ? "bg-white text-gray-800 shadow-sm" : "text-gray-400"
                }`}
              >
                ENGLISH
              </button>
              <button
                onClick={() => setLanguage("hi")}
                className={`px-3 py-1 rounded-md text-[10px] font-bold ${
                  language === "hi" ? "bg-white text-gray-800 shadow-sm" : "text-gray-400"
                }`}
              >
                हिंदी
              </button>
            </div>
          </div>

          {/* Simulate logout */}
          <button
            onClick={logout}
            className="w-full flex items-center justify-between p-4 text-xs font-semibold text-red-600 hover:bg-red-50/50 transition-colors"
          >
            <span className="flex items-center gap-2">
              <LogOut size={15} className="text-red-400" />
              <span>{t.logout}</span>
            </span>
            <span className="text-[10px] font-bold uppercase text-red-400">Exit Desk</span>
          </button>
        </div>

        {/* Version label */}
        <p className="text-center text-[10px] text-gray-400 font-bold uppercase tracking-wider py-2">
          FixMyStreet India PWA • V1.2.0 • Code ninjas vibe2ship
        </p>
      </div>
    </div>
  );
}
