import type { AttendanceAccessProps } from "@/features/attendance/records/types/attendance.types";
import { useAttendanceAccess } from "@/features/attendance/hooks/useAttendanceAccess";

export const useAttendanceRecordsAccess = (accessProps: AttendanceAccessProps) => {
  const {
    hasViewAccess,
    hasCreateAccess,
    hasApproveAccess,
    hasFullAccess,
    role,
    sessionStatus,
  } = useAttendanceAccess(accessProps);

  return {
    canView: hasViewAccess,
    canCreate: hasCreateAccess,
    canApprove: hasApproveAccess,
    hasFullAccess,
    role,
    sessionStatus,
  };
};
