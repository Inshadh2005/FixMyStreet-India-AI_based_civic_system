import React, { useState, useEffect } from "react";
import { Download, X } from "lucide-react";

export default function InstallPrompt() {
  const [showPrompt, setShowPrompt] = useState(false);

  useEffect(() => {
    // Show prompt after 3 seconds on load
    const timer = setTimeout(() => {
      const dismissed = localStorage.getItem("pwa_prompt_dismissed");
      if (!dismissed) {
        setShowPrompt(true);
      }
    }, 3000);

    return () => clearTimeout(timer);
  }, []);

  const handleDismiss = () => {
    localStorage.setItem("pwa_prompt_dismissed", "true");
    setShowPrompt(false);
  };

  const handleInstall = () => {
    alert("To install FixMyStreet India, open your browser sharing menu and select 'Add to Home Screen'.");
    handleDismiss();
  };

  if (!showPrompt) return null;

  return (
    <div
      id="pwa-install-prompt"
      className="fixed bottom-20 left-4 right-4 bg-gradient-to-r from-orange-500 to-amber-500 text-white rounded-2xl p-4 shadow-xl z-50 flex items-center justify-between border border-orange-400 animate-slide-up max-w-lg mx-auto"
    >
      <div className="flex items-center gap-3">
        <div className="bg-white/20 p-2 rounded-xl">
          <Download size={20} className="text-white stroke-[2.5]" />
        </div>
        <div>
          <p className="font-bold text-sm">Install FixMyStreet India</p>
          <p className="text-xs text-white/90">Add to home screen for offline access</p>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <button
          onClick={handleInstall}
          id="install-now-btn"
          className="bg-white text-orange-600 hover:bg-orange-50 px-3.5 py-1.5 rounded-xl text-xs font-bold shadow-sm transition active:scale-95"
        >
          Install
        </button>
        <button
          onClick={handleDismiss}
          id="dismiss-install-btn"
          className="text-white/80 hover:text-white p-1 rounded-full hover:bg-white/10"
        >
          <X size={18} />
        </button>
      </div>
    </div>
  );
}
