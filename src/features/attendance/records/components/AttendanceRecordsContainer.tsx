"use client";

import React from "react";
import { AttendanceHref, attendanceLabel } from "@/utils/breadCrumbsConstant";
import AttendanceHeaderContainer from "@/features/attendance/records/components/AttendanceHeaderContainer";
import AttendanceTableContainer from "@/features/attendance/records/components/AttendanceTableContainer";
import type { AttendanceRecordsContainerProps } from "@/features/attendance/records/types/attendance.types";
import { useAttendanceRecordsAccess } from "@/features/attendance/records/hooks/useAttendanceRecordsAccess";

const AttendanceRecordsContainer: React.FC<AttendanceRecordsContainerProps> = ({
  accessProps,
}) => {
  const {
    canView,
    canCreate,
    canApprove,
    hasFullAccess,
    sessionStatus,
    role,
  } = useAttendanceRecordsAccess(accessProps);

  return (
    <div className="bg-white dark:bg-gray-900 pb-1.5">
      <AttendanceHeaderContainer
        title="Attendance Record"
        breadcrumbs={[{ label: attendanceLabel, href: AttendanceHref }]}
        canView={canView}
        canCreate={canCreate}
        hasFullAccess={hasFullAccess}
        sessionStatus={sessionStatus}
      />

      <AttendanceTableContainer
        canView={canView}
        canApprove={canApprove}
        hasFullAccess={hasFullAccess}
        role={role}
      />
    </div>
  );
};

export default AttendanceRecordsContainer;
