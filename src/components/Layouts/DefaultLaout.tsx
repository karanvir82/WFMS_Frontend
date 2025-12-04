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
  const { sidebarOpen, setSidebarOpen, isCollapsed, setIsCollapsed, user } =
    useSidebar();

  if (user === null) {
    // Optional: loading state or null until user is loaded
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
