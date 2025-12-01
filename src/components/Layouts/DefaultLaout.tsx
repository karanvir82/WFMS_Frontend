"use client";
import React, { useState, useEffect, ReactNode } from "react";
import Sidebar from "@/components/Sidebar";
import PMSidebar from "@/components/pm/PMSidebar";
import EmployeeSidebar from "@/components/employee/EmployeeSidebar";
import Header from "@/components/Header";
import { useRouter } from "next/navigation";
import { getToken, getUserInfo } from "@/lib/utils/cookies";
export default function DefaultLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const router = useRouter();
  const [user, setUser] = useState<{
    name?: string;
    email?: string;
    role?: string;
  } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedUser = getUserInfo();
    setUser(storedUser);
    setLoading(false);
  }, []);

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
      <Sidebar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />
    );
  };

  return (
    <>
      <div className="flex flex-col h-screen overflow-hidden">
        {/* <!-- ===== Header Start ===== --> */}
        <Header sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />
        {/* <!-- ===== Header End ===== --> */}

        {/* <!-- ===== Content Wrapper Start ===== --> */}
        <div className="flex flex-1 overflow-hidden">
          {/* <!-- ===== Sidebar Start ===== --> */}
          {renderSidebar()}
          {/* <!-- ===== Sidebar End ===== --> */}

          {/* <!-- ===== Main Content Start ===== --> */}
          <div className="relative flex flex-1 flex-col overflow-y-auto overflow-x-hidden">
            <main>
              <div className="mx-auto mt-2  p-2 md:p-2 2xl:p-2 bg-[#fff] dark:bg-[#0D1A4D]">
                {children}
              </div>
            </main>
          </div>
          {/* <!-- ===== Main Content End ===== --> */}
        </div>
        {/* <!-- ===== Content Wrapper End ===== --> */}
      </div>
      {/* <!-- ===== Page Wrapper End ===== --> */}
    </>
  );
}
