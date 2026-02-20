import { useCallback } from "react";

import type { ApprovalStatus, StatusOption } from "../types/attendance.types";

export const useAttendanceStatusHelpers = (
  approvalStatuses: ApprovalStatus[]
) => {
  const getStatusDisplay = useCallback((statusCode: number): string => {
    const statusMap: { [key: number]: string } = {
      0: "Submitted",
      1: "Present",
      2: "Absent",
      3: "Leave",
      4: "Idle",
      5: "Holiday",
      6: "Week Off",
      7: "Absent_NA",
      8: "Incomplete",
    };
    return statusMap[statusCode] || "Submitted";
  }, []);

  const getStatusClasses = useCallback((statusCode: number): string => {
    const classMap: { [key: number]: string } = {
      0: "text-[gray-600] border border-gray-300",
      1: "text-[#48952A] border border-[#48952A]",
      2: "text-[#FF4646] border border-[#FF4646]",
      3: "text-[#E9AC12] border border-[#E9AC12]",
      4: "text-[#E9AC12] border border-[#E9AC12]",
      5: "text-[#E9AC12] border border-[#E9AC12]",
      6: "text-[#FF4646] border border-[#FF4646]",
      7: "text-[#FF4646] border border-[#FF4646]",
      8: "text-[#E9AC12] border border-[#E9AC12]",
    };
    return classMap[statusCode] || "text-gray-600 border border-gray-300";
  }, []);

  const getStatusOptions = useCallback((): StatusOption[] => {
    if (approvalStatuses.length > 0) {
      return approvalStatuses
        .filter((status) => status.code >= 1 && status.code <= 6)
        .map((status) => {
          const displayNameMap: { [key: string]: string } = {
            P: "Present",
            A: "Absent",
            L: "Leave",
            IDLE: "Idle",
            H: "Holiday",
            WO: "Week Off",
          };

          const displayName =
            displayNameMap[status.name] || getStatusDisplay(status.code);

          return {
            code: status.code,
            name: displayName,
          };
        });
    }

    return [];
  }, [approvalStatuses, getStatusDisplay]);

  const getStatusCodeFromName = useCallback(
    (statusName: string): number => {
      if (!statusName) return 0;

      const statusOptions = getStatusOptions();
      const statusFromApi = statusOptions.find((s) => s.name === statusName);
      if (statusFromApi) return statusFromApi.code;

      const statusMap: { [key: string]: number } = {
        Submitted: 0,
        Present: 1,
        Absent: 2,
        Leave: 3,
        Idle: 4,
        Holiday: 5,
        "Week Off": 6,
        Absent_NA: 7,
        Incomplete: 8,
      };

      return statusMap[statusName] || 0;
    },
    [getStatusOptions]
  );

  return {
    getStatusDisplay,
    getStatusClasses,
    getStatusOptions,
    getStatusCodeFromName,
  };
};
