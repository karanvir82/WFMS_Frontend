"use client";

import "jsvectormap/dist/jsvectormap.css";
import "flatpickr/dist/flatpickr.min.css";
import "@/css/satoshi.css";
import "@/css/style.css";

import React, { useEffect, useMemo, useState } from "react";
import UnauthorizedModal from "@/components/UnauthorizedModal";
import Loader from "@/components/common/Loader";
import OfflinePopup from "@/components/Alerts/OfflinePopup";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { SidebarProvider } from "@/components/Sidebar/SideBarContext";
import { Toaster } from "sonner";
import { AttendanceProvider } from "@/components/Admin/context/AttendanceContext";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const queryClient = useMemo(() => new QueryClient(), []);
  const [unauthorizedOpen, setUnauthorizedOpen] = useState(false);

  useEffect(() => {
    const handler = () => setUnauthorizedOpen(true);
    window.addEventListener("unauthorized-modal", handler);
    return () => window.removeEventListener("unauthorized-modal", handler);
  }, []);

  const handleLogin = () => {
    setUnauthorizedOpen(false);
    const base = process.env.NEXT_PUBLIC_BASE_URL || "/";
    window.location.href = base;
  };

  return (
    <html lang="en">
      <body suppressHydrationWarning>
        <QueryClientProvider client={queryClient}>
          <SidebarProvider>
            <AttendanceProvider>{children}</AttendanceProvider>
          </SidebarProvider>
        </QueryClientProvider>

        <UnauthorizedModal open={unauthorizedOpen} onLogin={handleLogin} />
        <OfflinePopup />
        <Toaster richColors position="top-center" closeButton duration={3000} />
           <div id="modal-root" />
      </body>
    </html>
  );
}
