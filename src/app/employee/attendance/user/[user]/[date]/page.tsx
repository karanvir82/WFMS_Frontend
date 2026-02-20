import React from "react";
import { Metadata } from "next";
import DefaultLayout from "@/components/Layouts/DefaultLaout";
import AttendanceDetails from "@/components/Admin/AttendanceDetails/AttendanceDetails";
import EmployeeAttendanceDetail from "@/components/employee/UserAttendeceDetail/UserAttendenceDetail";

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

      <EmployeeAttendanceDetail />
    </DefaultLayout>
  );
};

export default Create;
