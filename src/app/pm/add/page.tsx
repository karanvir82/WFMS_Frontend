import { Metadata } from "next";
import DefaultLayout from "@/components/Layouts/DefaultLaout";
import React from "react";
import EmployeeInput from "@/components/FormElements/EmployeeInput/EmployeeInput";
import Breadcrumb from "@/components/Breadcrumbs/Breadcrumb";

export const metadata: Metadata = {
  title: "Onaqt WFMS",

  icons: {
    icon: "/images/favicon.ico", // main favicon
  },
};

export default function Home() {
  return (
    <>
      <DefaultLayout>
        {/* <Breadcrumb pageName="Add New Employee" userRole="sub-admin" /> */}

        <EmployeeInput />
      </DefaultLayout>
    </>
  );
}
