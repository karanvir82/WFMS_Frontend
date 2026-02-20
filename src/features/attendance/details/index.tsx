"use client";

import React from "react";

import AttendanceDetailAccessGate from "@/features/attendance/details/components/AttendanceDetailAccessGate";
import AttendanceDetailContainer from "@/features/attendance/details/components/AttendanceDetailContainer";

const AttendanceDetailPage: React.FC = () => {
  return (
    <AttendanceDetailAccessGate>
      {(accessProps) => <AttendanceDetailContainer accessProps={accessProps} />}
    </AttendanceDetailAccessGate>
  );
};

export default AttendanceDetailPage;
