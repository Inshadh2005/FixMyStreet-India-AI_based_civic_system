import React, { createContext, useContext, useState, useEffect } from "react";
import { UserProfile } from "../types";
import { fetchSession, loginAs } from "../services/api";

interface AppContextType {
  user: UserProfile | null;
  loading: boolean;
  language: "en" | "hi";
  setLanguage: (lang: "en" | "hi") => void;
  login: (role: "citizen" | "authority", displayName?: string, phone?: string) => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [language, setLangState] = useState<"en" | "hi">("en");

  const initializeApp = async () => {
    setLoading(true);
    try {
      const { user: activeUser } = await fetchSession();
      setUser(activeUser);
      
      const storedLang = localStorage.getItem("language") as "en" | "hi";
      if (storedLang) {
        setLangState(storedLang);
      }
    } catch (error) {
      console.error("Failed to load session", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    initializeApp();
  }, []);

  const setLanguage = (lang: "en" | "hi") => {
    setLangState(lang);
    localStorage.setItem("language", lang);
  };

  const login = async (role: "citizen" | "authority", displayName?: string, phone?: string) => {
    setLoading(true);
    try {
      const res = await loginAs(role, displayName, phone);
      setUser(res.user);
    } catch (err) {
      console.error(err);
      alert("Login failed");
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
  };

  const refreshUser = async () => {
    try {
      const { user: activeUser } = await fetchSession();
      setUser(activeUser);
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <AppContext.Provider value={{ user, loading, language, setLanguage, login, logout, refreshUser }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error("useApp must be used within an AppProvider");
  }
  return context;
}
