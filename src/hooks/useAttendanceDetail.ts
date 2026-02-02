// hooks/useWorkSites.ts
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  WorkSiteResponse,
  GeoTrackingResponse,
  WorkSiteActivitiesResponse,
  WorkApproveResponse,
  WorkApproveData,
} from "@/types/attendanceDetail";
import {
  getGeoTrackingByEmployeeAndDate,
  getWorkSiteProgressByEmployeeAndDate,
  getWorkSitesByEmployeeAndDate,
  postWorkApprove,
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
    enabled: !!employeeId && !!date,
    retry: false,
        refetchOnWindowFocus: false,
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
    retry: false,
        refetchOnWindowFocus: false,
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
    enabled: !!workSiteId && !!employeeId && !!date,
    retry: false,
        refetchOnWindowFocus: false,
  });
}

export function useWorkApprove(
  callbacks: {
    onSuccess?: (data: WorkApproveResponse) => void;
    onError?: (error: Error) => void;
  } = {}
) {
  const queryClient = useQueryClient();

  return useMutation<WorkApproveResponse, Error, WorkApproveData>({
    // WorkApproveData is now an array
    mutationFn: postWorkApprove, // This function should accept array
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["workSites"] });
      queryClient.invalidateQueries({ queryKey: ["workSiteProgress"] });
      callbacks.onSuccess?.(data);
    },
    onError: (error) => {
      console.error("❌ Work approval failed:", error);
      callbacks.onError?.(error);
    },
    retry: false,
  });
}
