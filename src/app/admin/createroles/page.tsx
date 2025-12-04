import { Metadata } from "next";
import DefaultLayout from "@/components/Layouts/DefaultLaout";
import React from "react";
import Breadcrumb from "@/components/Breadcrumbs/Breadcrumb";
import UserRoleTables from "@/components/UserRoles/UserRoleTables";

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
        {/* <Breadcrumb pageName="User Roles and Permissions" userRole="admin" /> */}
        <UserRoleTables />
      </DefaultLayout>
    </>
  );
}
