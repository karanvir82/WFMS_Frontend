// hooks/useWorkSites.ts
import { useQuery } from "@tanstack/react-query";

import { WorkSiteResponse } from "@/types/attendanceDetail";
import { getWorkSitesByEmployeeAndDate } from "@/lib/api/attendanceDetail/attendanceDetailApi";

export function useWorkSitesByEmployeeAndDate(
  employeeId: number | undefined,
  date: string | undefined
) {
  return useQuery<WorkSiteResponse, Error>({
    queryKey: ["workSites", employeeId, date],
    queryFn: () => {
      if (!employeeId || !date) {
        throw new Error("Employee ID and date are required");
      }
      return getWorkSitesByEmployeeAndDate(employeeId, date);
    },
    enabled: !!employeeId && !!date, // Only run query when both values are provided
  });
}
