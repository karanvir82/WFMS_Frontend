"use client";

import React from "react";
import AttendanceSummaryAccessGate from "@/features/attendance/summary/components/AttendanceSummaryAccessGate";
import AttendanceSummaryContainer from "@/features/attendance/summary/components/AttendanceSummaryContainer";

const AttendanceSummaryPage: React.FC = () => {
  return (
    <AttendanceSummaryAccessGate>
      {(accessProps) => (
        <AttendanceSummaryContainer accessProps={accessProps} />
      )}
    </AttendanceSummaryAccessGate>
  );
};

export default AttendanceSummaryPage;
