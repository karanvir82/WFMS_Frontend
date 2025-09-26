"use client";
import React, { useState, useEffect, ReactNode } from "react";
import Sidebar from "@/components/Sidebar";
import PMSidebar from "@/components/pm/PMSidebar";
import EmployeeSidebar from "@/components/employee/EmployeeSidebar";
import Header from "@/components/Header";
import { useSession, signOut } from "next-auth/react"; // For session management
import { useRouter } from "next/navigation"; // For navigation
// declare module "next-auth" {
//   interface Session {
//     user: {
//       name?: string | null;
//       email?: string | null;
//       image?: string | null;
//       role?: string; // Add role property
//     };
//   }
// }

export default function DefaultLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { data: session, status } = useSession(); // Get session status
  const router = useRouter();

  // Handle loading state while session is loading
  // const [loading, setLoading] = useState(status === "loading");

  // useEffect(() => {
  //   setLoading(status === "loading");
  // }, [status]);
  const isLoading = status === "loading";

  // Handle logout functionality
  const handleLogout = async () => {
    // Clear local storage
    localStorage.removeItem("access_token");
    localStorage.removeItem("user_role");
    localStorage.removeItem("saved_email");
    localStorage.removeItem("saved_password");

    // Sign out using next-auth and redirect to home
    await signOut({ callbackUrl: "/" });
    router.push("/");
  };

  // Render the appropriate sidebar based on user role
  const renderSidebar = () => {
    if (!session || isLoading) return null;
    switch (session.user.role) {
      case "admin":
        return (
          <Sidebar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />
        );
      case "pm":
        return (
          <PMSidebar
            sidebarOpen={sidebarOpen}
            setSidebarOpen={setSidebarOpen}
          />
        );
      case "employee":
        return (
          <EmployeeSidebar
            sidebarOpen={sidebarOpen}
            setSidebarOpen={setSidebarOpen}
          />
        );
      default:
        return null;
    }
  };

  // Render loading state if session is loading
  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen bg-[#fff] dark:bg-[#0D1A4D]">
        <p className="text-lg text-gray-600 dark:text-gray-300">Loading...</p>
      </div>
    );
  }

  return (
    <>
      {/* <!-- ===== Page Wrapper Start ===== --> */}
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
              <div className="mx-auto max-w-screen-2xl p-2 md:p-2 2xl:p-2 bg-[#fff] dark:bg-[#0D1A4D]">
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
