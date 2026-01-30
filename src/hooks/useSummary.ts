// attendance.hooks.ts
import { useQuery } from "@tanstack/react-query";

import {
  AttendanceSummaryResponse,
  EmployeeAttendanceResponse,
  AttendanceRecordsResponse,
} from "@/types/Summarize";
import {
  getAttendanceSummary,
  getEmployeeAttendanceCount,
  getEmployeeAttendanceDetails,
} from "@/lib/api/summary/summaryApi";
import { toast } from "sonner";

export function useAttendanceSummary(
  options?: {
    page?: number;
    limit?: number;
    is_all?: boolean;
    is_export?: boolean;
    enabled?: boolean;
    date_filter?: string;
    from_date?: string;
    to_date?: string;
    keyword?: string;
  },
  callbacks: {
    onError?: (error: Error) => void;
    onSuccess?: (data: AttendanceSummaryResponse) => void;
  } = {}
) {
  const {
    page,
    limit,
    is_all = false,
    is_export = false,
    enabled = true,
    date_filter,
    from_date,
    to_date,
    keyword,
  } = options || {};

  return useQuery<AttendanceSummaryResponse, Error>({
    queryKey: [
      "attendance-summary",
      page,
      limit,
      is_all,
      is_export,
      date_filter,
      from_date,
      to_date,
      keyword,
    ],
    queryFn: async () => {
      try {
        return await getAttendanceSummary({
          page,
          limit,
          is_all,
          is_export,
          date_filter,
          from_date,
          to_date,
          keyword,
        });
      } catch (error: any) {
        console.error(
          "Error fetching attendance summary:",
          error.message || error
        );
        throw error;
      }
    },
    enabled,
    onError: (error: Error) => {
      // Show toast notification
      toast.error(`Failed to fetch attendance summary: ${error.message}`);
      // Call the provided callback if it exists
      if (callbacks.onError) {
        callbacks.onError(error);
      }
    },
    ...(callbacks.onError && { onError: callbacks.onError }),
    retry: false,
        refetchOnWindowFocus: false,
  });
}


export function useEmployeeAttendanceCount(
  params?: {
    year?: number;
    month?: number;
    date_filter?: string;
    from_date?: string;
    to_date?: string;
    keyword?: string;
  },
  callbacks: {
    onError?: (error: Error) => void;
    onSuccess?: (data: EmployeeAttendanceResponse) => void;
  } = {}
) {
  // Set default values: year=2025, month=12
  const year = params?.year ?? 2025;
  const month = params?.month ?? 12;

  return useQuery<EmployeeAttendanceResponse, Error>({
    queryKey: [
      "employee-attendance-count",
      year,
      month,
      params?.date_filter,
      params?.from_date,
      params?.to_date,
      params?.keyword,
    ],
    queryFn: async () => {
      return await getEmployeeAttendanceCount(params);
    },
    enabled: true, // Always enabled since we have defaults
    ...(callbacks.onError && {
      onError: (error: Error) => {
        toast.error(`Failed to fetch attendance summary: ${error.message}`);
        callbacks.onError!(error);
      },
    }),
    ...(callbacks.onSuccess && {
      onSuccess: callbacks.onSuccess,
      retry: false,
        refetchOnWindowFocus: false,
    }),
  });
}

/////////////////////////////////////
// Add to useSummary.ts

export function useEmployeeAttendanceDetails(
  params: {
    employeeId: number;
    page?: number;
    limit?: number;
  },
  callbacks: {
    onError?: (error: Error) => void;
    onSuccess?: (data: AttendanceRecordsResponse) => void;
  } = {}
) {
  const { employeeId, page = 1, limit = 10 } = params;

  return useQuery<AttendanceRecordsResponse, Error>({
    queryKey: ["employee-attendance-details", employeeId, page, limit],
    queryFn: async () => {
      try {
        return await getEmployeeAttendanceDetails({
          employeeId,
          page,
          limit,
        });
      } catch (error: any) {
        console.error(
          "Error fetching employee attendance details:",
          error.message || error
        );
        throw error;
      }
    },
    enabled: !!employeeId, // Only enable when employeeId is provided
    ...(callbacks.onError && {
      onError: (error: Error) => {
        toast.error(
          `Failed to fetch employee attendance details: ${error.message}`
        );
        callbacks.onError!(error);
      },
    }),
    ...(callbacks.onSuccess && {
      onSuccess: callbacks.onSuccess,
      retry: false,
        refetchOnWindowFocus: false,
    }),
  });
}
