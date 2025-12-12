import React from "react";
import Link from "next/link";
import Image from "next/image";
import Breadcrumb from "@/components/Breadcrumbs/Breadcrumb";
import { Metadata } from "next";
import DefaultLayout from "@/components/Layouts/DefaultLaout";
import AdminAttendance from "@/components/Admin/AdminAttendance/AdminAttendance";
import AttendanceDetails from "@/components/Admin/AttendanceDetails/AttendanceDetails";
import SummarizeRecord from "@/components/Admin/Attendance Summary/AttendanceSummary";

export const metadata: Metadata = {
  title: "Onaqt WFMS",

  icons: {
    icon: "/images/favicon.ico", // main favicon
  },
};

const Create: React.FC = () => {
  return (
    <DefaultLayout>
      {/* <Breadcrumb pageName="Create a new site" userRole="admin" /> */}

      <SummarizeRecord />
    </DefaultLayout>
  );
};

export default Create;
