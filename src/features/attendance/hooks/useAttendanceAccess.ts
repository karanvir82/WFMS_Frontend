import type { AttendanceAccessProps } from "@/features/attendance/records/types/attendance.types";
import { admin, dh, ops, pm } from "@/utils/constants";

const normalizeRole = (role?: string | null) =>
  (role ?? "").trim().toLowerCase();

export const useAttendanceAccess = (accessProps: AttendanceAccessProps) => {
  const role = accessProps.role;
  const normalizedRole = normalizeRole(role);
  const hasFullAccess = Boolean(accessProps.hasFullAccess);
  const hasViewAccess = Boolean(accessProps.canView || hasFullAccess);
  const hasCreateAccess = Boolean(accessProps.canCreate || hasFullAccess);
  const hasApproveAccess = Boolean(accessProps.canApprove || hasFullAccess);
  const isAdmin = normalizedRole === normalizeRole(admin);
  const isManager =
    normalizedRole === normalizeRole(pm) ||
    normalizedRole === normalizeRole(dh) ||
    normalizedRole === normalizeRole(ops) ||
    normalizedRole === "oops";

  return {
    hasViewAccess,
    hasCreateAccess,
    hasApproveAccess,
    hasFullAccess,
    isManager,
    isAdmin,
    role,
    normalizedRole,
    sessionStatus: accessProps.sessionStatus,
  };
};
