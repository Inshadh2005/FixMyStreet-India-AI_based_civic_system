import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AppProvider, useApp } from "./store/AppContext";
import Login from "./pages/Login";
import Home from "./pages/Home";
import Explore from "./pages/Explore";
import NewReport from "./pages/NewReport";
import ReportDetails from "./pages/ReportDetails";
import Analytics from "./pages/Analytics";
import Profile from "./pages/Profile";
import BottomNav from "./components/common/BottomNav";
import InstallPrompt from "./components/common/InstallPrompt";

// Layout wrapper to inject BottomNav and PWA prompt when logged in
function MainLayout() {
  const { user, loading } = useApp();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="w-8 h-8 border-3 border-orange-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) {
    return <Login />;
  }

  return (
    <div className="min-h-screen bg-slate-50 text-gray-800">
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/explore" element={<Explore />} />
        <Route path="/new-report" element={<NewReport />} />
        <Route path="/report/:id" element={<ReportDetails />} />
        <Route path="/analytics" element={<Analytics />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      
      <BottomNav />
      <InstallPrompt />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <MainLayout />
      </BrowserRouter>
    </AppProvider>
  );
}
