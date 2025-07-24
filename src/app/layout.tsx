"use client";
import "jsvectormap/dist/css/jsvectormap.css";
import "flatpickr/dist/flatpickr.min.css";
import "@/css/satoshi.css";
import "@/css/style.css";
import React, { useEffect, useState } from "react";
import Loader from "@/components/common/Loader";
import OfflinePopup from "@/components/Alerts/OfflinePopup";
import DefaultLayout from "@/components/Layouts/DefaultLaout"; // Import DefaultLayout
import { SessionProvider } from "next-auth/react"; // Add SessionProvider

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    setTimeout(() => setLoading(false), 1000);
  }, []);

  return (
    <html lang="en">
      <body suppressHydrationWarning={true}>
        {loading ? (
          <Loader />
        ) : (
          <SessionProvider>
            {/* <DefaultLayout> */}
              {children}
              
              {/* </DefaultLayout> */}
          </SessionProvider>
        )}
        <OfflinePopup />
      </body>
    </html>
  );
}