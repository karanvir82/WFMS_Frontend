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

  // Load user + collapsed state once on mount
  useEffect(() => {
    const saved = localStorage.getItem("sidebar-collapsed");
    setIsCollapsed(saved === "true");
    setUser(getUserInfo());
  }, []);

  // Persist collapse state
  useEffect(() => {
    localStorage.setItem("sidebar-collapsed", String(isCollapsed));
  }, [isCollapsed]);

  return (
    <SidebarContext.Provider
      value={{ sidebarOpen, setSidebarOpen, isCollapsed, setIsCollapsed, user }}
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
