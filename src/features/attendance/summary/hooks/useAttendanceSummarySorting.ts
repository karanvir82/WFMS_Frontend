import { useMemo } from "react";

import type {
  UseAttendanceSummarySortingProps,
} from "@/features/attendance/summary/types/summary.types";

export const useAttendanceSummarySorting = ({
  records,
  sortField,
  sortDirection,
}: UseAttendanceSummarySortingProps) => {
  return useMemo(() => {
    if (!sortField) return records;

    const recordsToSort = [...records];

    return recordsToSort.sort((a, b) => {
      let aVal: string | number = "";
      let bVal: string | number = "";

      switch (sortField) {
        case "id":
          aVal = a.id;
          bVal = b.id;
          break;
        case "circle":
          aVal = a.circle.toLowerCase();
          bVal = b.circle.toLowerCase();
          break;
        case "manager":
          aVal = a.manager.toLowerCase();
          bVal = b.manager.toLowerCase();
          break;
        case "employee":
          const getNamePart = (employeeStr: string) => {
            const match = employeeStr.match(/^([^(]+)/);
            return match
              ? match[1].trim().toLowerCase()
              : employeeStr.toLowerCase();
          };
          aVal = getNamePart(a.employee);
          bVal = getNamePart(b.employee);
          break;
        case "absent":
          const extractDays = (daysStr: string) => {
            const match = daysStr.match(/(\d+)/);
            return match ? parseInt(match[1], 10) : 0;
          };
          aVal = extractDays(a.absent);
          bVal = extractDays(b.absent);
          break;
        default:
          aVal = "";
          bVal = "";
      }

      if (aVal < bVal) return sortDirection === "asc" ? -1 : 1;
      if (aVal > bVal) return sortDirection === "asc" ? 1 : -1;
      return 0;
    });
  }, [records, sortField, sortDirection]);
};
