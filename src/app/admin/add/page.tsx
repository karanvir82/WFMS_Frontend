import { Metadata } from "next";
import DefaultLayout from "@/components/Layouts/DefaultLaout";
import React from "react";
import EmployeeInput from "@/components/FormElements/EmployeeInput/EmployeeInput";
import Breadcrumb from "@/components/Breadcrumbs/Breadcrumb";

export const metadata: Metadata = {
  title:
    // "Next.js E-commerce Dashboard Page | NextAdmin - Next.js Dashboard Kit",
    "Onaqt WFMS",
  description: "This is Next.js Home page for NextAdmin Dashboard Kit",
  icons: {
    icon: "/images/favicon.ico", // main favicon
  },
};

export default function Home() {
  return (
    <>
      <DefaultLayout>
        {/* <Breadcrumb pageName="Add New Employee" userRole="admin" /> */}

        <EmployeeInput />
      </DefaultLayout>
    </>
  );
}
