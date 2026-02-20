"use client";

import React from "react";
import AttendanceAccessGate from "@/features/attendance/records/components/AttendanceAccessGate";
import AttendanceRecordsContainer from "@/features/attendance/records/components/AttendanceRecordsContainer";

const AttendancePage: React.FC = () => {
  return (
    <AttendanceAccessGate>
      {(accessProps) => (
        <AttendanceRecordsContainer accessProps={accessProps} />
      )}
    </AttendanceAccessGate>
  );
};

export default AttendancePage;
