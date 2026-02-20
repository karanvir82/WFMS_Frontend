"use client";

import React from "react";

import AccessGate from "@/components/common/AccessGate";
import type { AttendanceDetailAccessGateProps } from "@/features/attendance/details/types/AttendanceDetailComponents.types";
import {
  approve,
  Attendance,
  create,
  Delete,
  edit,
  full_access,
  view,
} from "@/utils/routerConstant ";

const AttendanceDetailAccessGate: React.FC<AttendanceDetailAccessGateProps> = ({
  children,
}) => {
  return (
    <AccessGate featureName={Attendance} requireAnyPermission={false}>
      {({ permissions, sessionStatus, userInfo, role }) => {
        const canView = permissions[view] || false;
        const canCreate = permissions[create] || false;
        const canEdit = permissions[edit] || false;
        const canDelete = permissions[Delete] || false;
        const canApprove = permissions[approve] || false;
        const hasFullAccess = permissions[full_access] || false;

        return (
          <>
            {children({
              canView,
              canCreate,
              canEdit,
              canDelete,
              canApprove,
              hasFullAccess,
              sessionStatus,
              role,
              userInfo,
            })}
          </>
        );
      }}
    </AccessGate>
  );
};

export default AttendanceDetailAccessGate;
