"use client";
import "jsvectormap/dist/jsvectormap.css";
import "flatpickr/dist/flatpickr.min.css";
import "@/css/satoshi.css";
import "@/css/style.css";

import React, { useEffect, useState, useMemo } from "react";
import Loader from "@/components/common/Loader";
import OfflinePopup from "@/components/Alerts/OfflinePopup";
import DefaultLayout from "@/components/Layouts/DefaultLaout";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import AuthSessionProvider from "./AuthSessionProvider";
import { Toaster } from "sonner";
import { getToken } from "@/lib/utils/cookies";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const [loading, setLoading] = useState(true);
  const queryClient = useMemo(() => new QueryClient(), []);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 1000);
    return () => clearTimeout(timer);
  }, []);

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
        <OfflinePopup />
        <Toaster richColors position="top-center" closeButton={true} duration={3000} />

      </body>
    </html>
  );
}
