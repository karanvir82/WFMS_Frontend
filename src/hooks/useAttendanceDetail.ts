// hooks/useWorkSites.ts
import { useQuery } from "@tanstack/react-query";

import {
  WorkSiteResponse,
  GeoTrackingResponse,
} from "@/types/attendanceDetail";
import {
  getGeoTrackingByEmployeeAndDate,
  getWorkSitesByEmployeeAndDate,
} from "@/lib/api/attendanceDetail/attendanceDetailApi";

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

export function useGeoTrackingByEmployeeAndDate(
  employeeId: number | undefined,
  date: string | undefined
) {
  return useQuery<GeoTrackingResponse, Error>({
    queryKey: ["geoTracking", employeeId, date],
    queryFn: () => {
      if (!employeeId || !date) {
        throw new Error("Employee ID and date are required");
      }
      return getGeoTrackingByEmployeeAndDate(employeeId, date);
    },
    enabled: !!employeeId && !!date,
  });
}
