"use client";

import React from "react";

import ApprovalDropdown from "@/features/attendance/details/components/ApprovalDropdown";
import EmployeeInfoCard from "@/features/attendance/details/components/EmployeeInfoCard";
import { useAttendanceApproval } from "@/features/attendance/details/hooks/useAttendanceApproval";
import { useAttendanceDetailData } from "@/features/attendance/details/hooks/useAttendanceDetailData";
import { useAttendanceDetailAccess } from "@/features/attendance/details/hooks/useAttendanceDetailAccess";
import type { AttendanceDetailAccessProps } from "@/features/attendance/details/types/AttendanceDetail.types";

const AttendanceDetailHeaderContainer: React.FC<AttendanceDetailAccessProps> = (
  accessProps
) => {
  const { sessionStatus, userInfo, role } = useAttendanceDetailAccess(accessProps);
  const { breadcrumbItems, users, selectedDate, attendanceLogs } =
    useAttendanceDetailData();
  const { approvalDropdown } = useAttendanceApproval({
    attendanceLogs,
    users,
    selectedDate,
    sessionStatus,
    userInfo,
    role,
  });

  return (
    <EmployeeInfoCard
      title="Work Detail"
      breadcrumbs={breadcrumbItems}
      user={users}
      selectedDate={selectedDate}
      approvalSlot={
        <ApprovalDropdown
          isOpen={approvalDropdown.isOpen}
          selected={approvalDropdown.selected}
          options={approvalDropdown.options}
          isEnabled={approvalDropdown.isEnabled}
          selectedClassName={approvalDropdown.selectedClassName}
          onToggle={approvalDropdown.onToggle}
          onSelect={approvalDropdown.onSelect}
          isModalOpen={approvalDropdown.isModalOpen}
          selectedStatusName={approvalDropdown.selectedStatusName}
          selectedStatusClassName={approvalDropdown.selectedStatusClassName}
          remarks={approvalDropdown.remarks}
          onRemarksChange={approvalDropdown.onRemarksChange}
          onSubmit={approvalDropdown.onSubmit}
          onCancel={approvalDropdown.onCancel}
          isSubmitting={approvalDropdown.isSubmitting}
          userName={approvalDropdown.userName}
          selectedDate={approvalDropdown.selectedDate}
        />
      }
    />
  );
};

export default AttendanceDetailHeaderContainer;
