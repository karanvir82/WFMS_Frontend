// context/SidebarContext.tsx
"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { getUserInfo } from "@/lib/utils/cookies";

type User = {
  name?: string;
  email?: string;
  role?: string;
} | null;

type SidebarContextType = {
  sidebarOpen: boolean;
  setSidebarOpen: React.Dispatch<React.SetStateAction<boolean>>;
  isCollapsed: boolean;
  setIsCollapsed: React.Dispatch<React.SetStateAction<boolean>>;
  user: User;
  isLoading: boolean; // Add loading state
};

const SidebarContext = createContext<SidebarContextType | undefined>(undefined);

export const SidebarProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState<boolean>(false);
  const [user, setUser] = useState<User>(null);
  const [isLoading, setIsLoading] = useState(true); // Add loading state

  // Load user + collapsed state once on mount
  useEffect(() => {
    const loadUser = () => {
      try {
        const saved = localStorage.getItem("sidebar-collapsed");
        setIsCollapsed(saved === "true");

        // Get user info from cookies
        const userInfo = getUserInfo();
        setUser(userInfo);
      } catch (error) {
        console.error("Error loading user info:", error);
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    };

    // Small delay to ensure cookies are properly set
    const timer = setTimeout(loadUser, 100);

    return () => clearTimeout(timer);
  }, []);

  // Persist collapse state
  useEffect(() => {
    if (!isLoading) {
      localStorage.setItem("sidebar-collapsed", String(isCollapsed));
    }
  }, [isCollapsed, isLoading]);

  return (
    <SidebarContext.Provider
      value={{
        sidebarOpen,
        setSidebarOpen,
        isCollapsed,
        setIsCollapsed,
        user,
        isLoading, // Provide loading state
      }}
    >
      {children}
    </SidebarContext.Provider>
  );
};

// Custom hook for easy usage
export const useSidebar = () => {
  const context = useContext(SidebarContext);
  if (!context) {
    throw new Error("useSidebar must be used within SidebarProvider");
  }
  return context;
};
