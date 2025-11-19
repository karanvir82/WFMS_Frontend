"use client";
import "jsvectormap/dist/jsvectormap.css";
import "flatpickr/dist/flatpickr.min.css";
import "@/css/satoshi.css";
import "@/css/style.css";

import React, { useEffect, useState, useMemo } from "react";
import UnauthorizedModal from "@/components/UnauthorizedModal";
import Loader from "@/components/common/Loader";
import OfflinePopup from "@/components/Alerts/OfflinePopup";
import DefaultLayout from "@/components/Layouts/DefaultLaout";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import AuthSessionProvider from "./AuthSessionProvider";
import { Toaster } from "sonner";
import { useRouter } from "next/navigation";
import { getToken, removeToken, clearUserInfo } from "@/lib/utils/cookies";
import httpClient from "@/lib/api/httpClient";
import { toast } from "sonner";
import { unauthorizedModal } from "@/utils/constants";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const [loading, setLoading] = useState(true);
  const [unauthorizedOpen, setUnauthorizedOpen] = useState(false);
  const queryClient = useMemo(() => new QueryClient(), []);
  const router = useRouter();

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 1000);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const handler = () => setUnauthorizedOpen(true);
    window.addEventListener(unauthorizedModal, handler);
    return () => window.removeEventListener(unauthorizedModal, handler);
  }, []);

  const handleLogin = async () => {
    setUnauthorizedOpen(false);
    removeToken();
    clearUserInfo();
    localStorage.clear();
    sessionStorage.clear();
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "/";
    router.push(baseUrl);
  };

  return (
    <html lang="en">
      <body suppressHydrationWarning={true}>
        {loading ? (
          <Loader />
        ) : (
          <QueryClientProvider client={queryClient}>
            {children}
          </QueryClientProvider>
        )}
        <UnauthorizedModal open={unauthorizedOpen} onLogin={handleLogin} />
        <OfflinePopup />
        <Toaster richColors position="top-center" closeButton={true} duration={3000} />
      </body>
    </html>
  );
}
