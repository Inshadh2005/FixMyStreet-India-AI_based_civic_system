import React from "react";
import { Link, useLocation } from "react-router-dom";
import { Home, MapPin, Plus, BarChart3, User } from "lucide-react";

export default function BottomNav() {
  const location = useLocation();
  const currentPath = location.pathname;

  const navItems = [
    { path: "/", icon: Home, label: "Home" },
    { path: "/explore", icon: MapPin, label: "Explore" },
    { path: "/new-report", icon: Plus, label: "Report", highlight: true },
    { path: "/analytics", icon: BarChart3, label: "Stats" },
    { path: "/profile", icon: User, label: "Profile" },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-2 pb-safe z-50 shadow-lg" id="bottom-navigation-bar">
      <div className="flex justify-around items-center h-16 max-w-lg mx-auto relative">
        {navItems.map(({ path, icon: Icon, label, highlight }) => {
          const isActive = currentPath === path;
          
          if (highlight) {
            return (
              <Link
                key={path}
                to={path}
                id="elevated-report-button"
                className="flex flex-col items-center -mt-6 z-10 transition-transform active:scale-95"
              >
                <div className="bg-orange-500 hover:bg-orange-600 text-white p-3.5 rounded-full shadow-lg shadow-orange-300 ring-4 ring-white transition-all">
                  <Icon size={26} className="stroke-[3]" />
                </div>
                <span className="text-[10px] font-semibold text-orange-600 mt-1">{label}</span>
              </Link>
            );
          }

          return (
            <Link
              key={path}
              to={path}
              id={`nav-item-${label.toLowerCase()}`}
              className={`flex flex-col items-center justify-center w-14 h-12 rounded-xl transition-all ${
                isActive ? "text-orange-500 scale-105" : "text-gray-400 hover:text-gray-600"
              }`}
            >
              <Icon size={20} className={isActive ? "stroke-[2.5]" : "stroke-[2]"} />
              <span className="text-[10px] font-medium mt-1">{label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
