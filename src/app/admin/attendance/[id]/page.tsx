import React from "react";
import DefaultLayout from "@/components/Layouts/DefaultLaout";

import AttendanceDetailPage from "@/features/attendance/details";
const Page: React.FC = () => {
  return (
    <DefaultLayout>
      <AttendanceDetailPage />
    </DefaultLayout>
  );
};

export default Page;
