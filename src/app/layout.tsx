"use client";
import "jsvectormap/dist/css/jsvectormap.css";
import "flatpickr/dist/flatpickr.min.css";
import "@/css/satoshi.css";
import "@/css/style.css";
import React, { useEffect, useState, useMemo } from "react";
import { useSession } from "next-auth/react";
import { setAccessToken } from "@/lib/api/httpClient";
import Loader from "@/components/common/Loader";
import OfflinePopup from "@/components/Alerts/OfflinePopup";
import DefaultLayout from "@/components/Layouts/DefaultLaout";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import AuthSessionProvider from "./AuthSessionProvider";
import { Toaster } from "sonner";

function AccessTokenSyncer() {
  const { data: session } = useSession();
  useEffect(() => {
    setAccessToken(session?.accessToken || null);
  }, [session]);
  return null;
}
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [loading, setLoading] = useState(true);
  const queryClient = useMemo(() => new QueryClient(), []);

  useEffect(() => {
    setTimeout(() => setLoading(false), 1000);
  }, []);

  return (
    <html lang="en">
      <body suppressHydrationWarning={true}>
        {loading ? (
          <Loader />
        ) : (
          <QueryClientProvider client={queryClient}>
            <AuthSessionProvider>
              <AccessTokenSyncer />
              {/* <DefaultLayout> */}
              {children}
              {/* </DefaultLayout> */}
            </AuthSessionProvider>
          </QueryClientProvider>
        )}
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
