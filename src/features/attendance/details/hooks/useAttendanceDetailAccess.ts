import { admin, dh, ops, pm } from "@/utils/constants";
import { useAttendanceAccess } from "@/features/attendance/hooks/useAttendanceAccess";
import type { AttendanceDetailAccessProps } from "@/features/attendance/details/types/AttendanceDetail.types";

const normalizeRole = (role?: string | null) =>
  (role ?? "").trim().toLowerCase();

export const useAttendanceDetailAccess = (
  accessProps: AttendanceDetailAccessProps
) => {
  const { normalizedRole, role, sessionStatus } = useAttendanceAccess(accessProps);
  const fallbackRole = normalizeRole(accessProps.userInfo?.role);
  const effectiveRole = normalizedRole || fallbackRole;

  const isPM = effectiveRole === normalizeRole(pm);
  const isDH =
    effectiveRole === normalizeRole(ops) ||
    effectiveRole === normalizeRole(dh) ||
    effectiveRole === "oops";
  const isHR = effectiveRole === normalizeRole(admin);

  return {
    sessionStatus,
    role,
    userInfo: accessProps.userInfo,
    isPM,
    isDH,
    isHR,
  };
};
