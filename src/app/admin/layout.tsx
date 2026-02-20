import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Onaqt WFMS",
  description: "Admin dashboard for managing workforce operations.",
  icons: {
    icon: "/images/favicon.ico",
  },
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
