import type { AttendanceSummaryAccessProps } from "@/features/attendance/summary/types/summary.types";
import { useAttendanceAccess } from "@/features/attendance/hooks/useAttendanceAccess";

export const useAttendanceSummaryAccess = (
  accessProps: AttendanceSummaryAccessProps
) => {
  const {
    hasViewAccess,
    hasCreateAccess,
    hasApproveAccess,
    hasFullAccess,
    isManager,
    isAdmin,
    role,
    sessionStatus,
  } = useAttendanceAccess(accessProps);

  return {
    hasViewAccess,
    hasCreateAccess,
    hasApproveAccess,
    hasFullAccess,
    isManager,
    isAdmin,
    role,
    sessionStatus,
  };
};
