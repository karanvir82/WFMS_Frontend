import React from "react";
import { Metadata } from "next";
import DefaultLayout from "@/components/Layouts/DefaultLaout";
import ApplyLeavePage from "@/components/Admin/ApplyLeave/ApplyLeave";

export const metadata: Metadata = {
  title:
    // "Next.js E-commerce Dashboard Page | NextAdmin - Next.js Dashboard Kit",
    "Onaqt WFMS",
  description: "This is Next.js Home page for NextAdmin Dashboard Kit",
  icons: {
    icon: "/images/favicon.ico", // main favicon
  },
};

const Create: React.FC = () => {
  return (
    <DefaultLayout>
        <ApplyLeavePage/>
    </DefaultLayout>
  );
};
/* <Breadcrumb pageName="Create a new site" userRole="admin" /> */
export default Create;
