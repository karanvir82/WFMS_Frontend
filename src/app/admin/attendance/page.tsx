import React from "react";
import DefaultLayout from "@/components/Layouts/DefaultLaout";
import AttendancePage from "@/features/attendance/records";

const Page: React.FC = () => {
  return (
    <DefaultLayout>
      <AttendancePage />
    </DefaultLayout>
  );
};

export default Page;

