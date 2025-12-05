"use client";

import React from "react";
import Sidebar from "@/components/Sidebar";
import EmployeeSidebar from "@/components/employee/EmployeeSidebar";
import Header from "@/components/Header";
import { useSidebar } from "../Sidebar/SideBarContext";

export default function DefaultLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const {
    sidebarOpen,
    setSidebarOpen,
    isCollapsed,
    setIsCollapsed,
    user,
    isLoading,
  } = useSidebar();

  // Show loading state or return null while loading
  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  // If no user but not loading, redirect to login or show unauthorized
  if (!user && !isLoading) {
    // You can redirect to login or show an unauthorized message
    window.location.href = process.env.NEXT_PUBLIC_BASE_URL || "/";
    return null;
  }

  const renderSidebar = () => {
    if (!user) return null;

    if (user.role === "employee") {
      return (
        <EmployeeSidebar
          sidebarOpen={sidebarOpen}
          setSidebarOpen={setSidebarOpen}
        />
      );
    }

    return (
      <Sidebar
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
        isCollapsed={isCollapsed}
        setIsCollapsed={setIsCollapsed}
      />
    );
  };

  return (
    <div className="flex flex-col h-screen overflow-hidden">
      <Header
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
        isCollapsed={isCollapsed}
        setIsCollapsed={setIsCollapsed}
      />

      <div className="flex flex-1 overflow-hidden">
        {renderSidebar()}

        <div className="relative flex flex-1 flex-col overflow-y-auto overflow-x-hidden">
          <main>
            <div className="mt-2 p-2 md:p-2 2xl:p-2 bg-white dark:bg-[#0D1A4D]">
              {children}
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}
