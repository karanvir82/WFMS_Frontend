import React from "react";
import DefaultLayout from "@/components/Layouts/DefaultLaout";
import AttendanceSummaryPage from "@/features/attendance/summary";

const Page: React.FC = () => {
  return (
    <DefaultLayout>
      <AttendanceSummaryPage />
    </DefaultLayout>
  );
};

export default Page;
