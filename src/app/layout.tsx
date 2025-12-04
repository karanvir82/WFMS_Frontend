"use client";

import "jsvectormap/dist/jsvectormap.css";
import "flatpickr/dist/flatpickr.min.css";
import "@/css/satoshi.css";
import "@/css/style.css";

import React, { useEffect, useState, useMemo } from "react";
import UnauthorizedModal from "@/components/UnauthorizedModal";
import { loginUser } from "@/lib/api/auth/authApi";
import Loader from "@/components/common/Loader";
import OfflinePopup from "@/components/Alerts/OfflinePopup";
import DefaultLayout from "@/components/Layouts/DefaultLaout";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

import { Toaster } from "sonner";
import { getToken } from "@/lib/utils/cookies";
import { SidebarProvider } from "@/components/Sidebar/SideBarContext";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [loading, setLoading] = useState(true);
  const [unauthorizedOpen, setUnauthorizedOpen] = useState(false);
  const queryClient = useMemo(() => new QueryClient(), []);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 1000);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const handler = () => setUnauthorizedOpen(true);
    window.addEventListener("unauthorized-modal", handler);
    return () => window.removeEventListener("unauthorized-modal", handler);
  }, []);

  const handleLogin = async () => {
    // You can show a login form/modal here, for now just reload

    setUnauthorizedOpen(false);
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "/";

    window.location.href = baseUrl;
  };

  return (
    <html lang="en">
      <body suppressHydrationWarning={true}>
        {loading ? (
          <Loader />
        ) : (
          <QueryClientProvider client={queryClient}>
            <SidebarProvider>{children}</SidebarProvider>
          </QueryClientProvider>
        )}
        <UnauthorizedModal open={unauthorizedOpen} onLogin={handleLogin} />
        <OfflinePopup />
        <Toaster
          richColors
          position="top-center"
          closeButton={true}
          duration={3000}
        />
      </body>
    </html>
  );
}
