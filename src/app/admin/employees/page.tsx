import { Metadata } from "next";
import DefaultLayout from "@/components/Layouts/DefaultLaout";
import React from "react";
import Employees from "@/components/FormElements/Employees/Employees";
import Breadcrumb from "@/components/Breadcrumbs/Breadcrumb";

export const metadata: Metadata = {
  title:
    // "Next.js E-commerce Dashboard Page | NextAdmin - Next.js Dashboard Kit",
    "Onaqt WFMS",

  icons: {
    icon: "/images/favicon.ico", // main favicon
  },
};

export default function Home() {
  return (
    <>
      <DefaultLayout>
        {/* <Breadcrumb pageName="Add New Employee" userRole="admin" /> */}

        <Employees />
      </DefaultLayout>
    </>
  );
}
