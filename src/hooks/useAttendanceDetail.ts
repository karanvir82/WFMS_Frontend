// hooks/useWorkSites.ts
import { useQuery } from "@tanstack/react-query";

import {
  WorkSiteResponse,
  GeoTrackingResponse,
  WorkSiteActivitiesResponse,
} from "@/types/attendanceDetail";
import {
  getGeoTrackingByEmployeeAndDate,
  getWorkSiteProgressByEmployeeAndDate,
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

export function useWorkSiteProgressByEmployeeAndDate(
  workSiteId: number | undefined,
  employeeId: number | undefined,
  date: string | undefined
) {
  return useQuery<WorkSiteActivitiesResponse, Error>({
    queryKey: ["workSiteProgress", workSiteId, employeeId, date],
    queryFn: () => {
      if (!workSiteId || !employeeId || !date) {
        throw new Error("Work Site ID, Employee ID, and Date are required");
      }

      return getWorkSiteProgressByEmployeeAndDate(workSiteId, employeeId, date);
    },
    enabled: !!workSiteId && !!employeeId && !!date, // Run only when all params are present
  });
}
