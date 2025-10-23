import { useQuery } from "@tanstack/react-query";
import {
  checkInAttendance,
  checkOutAttendance,
  getAttendanceDetails,
} from "@/lib/api/attendance/attendanceApi";
import {
  AttendanceStatusResponse,
  CheckInRequest,
  CheckInResponse,
  FormattedAttendance,
} from "@/types/attendance";
import { getAttendanceStatus } from "@/lib/api/attendance/attendanceApi";

export function useAttendance(enabled = true) {
  return useQuery<FormattedAttendance[], Error>({
    queryKey: ["attendance"],
    queryFn: async () => {
      const data = await getAttendanceDetails();

      if (data.success && data.code === 200) {
        return data.data.records.map((record) => {
          // Use the same status mapping as your component
          // This ensures consistency between the hook and component
          const statusMap: {
            [key: number]: "approved" | "rejected" | "pending";
          } = {
            0: "pending", // NO_ACTION → pending
            1: "pending", // P → pending
            2: "approved", // A → approved
            3: "rejected", // L → rejected
          };

          // Get the raw API status
          const apiStatus = (record as any).status;

          return {
            id: record.id,
            date: new Date(record.created_at).toLocaleDateString("en-GB", {
              day: "2-digit",
              month: "2-digit",
              year: "2-digit",
            }),
            employee_name: `${record.employee.name} / ${record.employee.code}`,
            employee_id: record.employee.id,
            clock_in: new Date(record.checkin.time).toLocaleTimeString(
              "en-US",
              {
                hour: "2-digit",
                minute: "2-digit",
                hour12: true,
              }
            ),
            clock_out: record.checkout?.time
              ? new Date(record.checkout.time).toLocaleTimeString("en-US", {
                  hour: "2-digit",
                  minute: "2-digit",
                  hour12: true,
                })
              : "00:00",
            working_hours: record.work_hours,
            apply_waiver: record.checkout?.time
              ? "Apply Waiver"
              : "Forget to mark evening attendance",
            status: statusMap[apiStatus] || "pending",
            can_hr_mark_attendance: record.can_hr_mark_attendance,
            // Add the raw API status for internal use
            _rawStatus: apiStatus, // This helps with debugging
          };
        });
      }

      return [];
    },
    enabled,
  });
}
import { useMutation, useQueryClient } from "@tanstack/react-query";

export function useCheckIn({
  onSuccess,
  onError,
}: {
  onSuccess?: (data: CheckInResponse, variables: CheckInRequest) => void;
  onError?: (error: Error) => void;
} = {}) {
  const queryClient = useQueryClient();

  return useMutation<CheckInResponse, Error, CheckInRequest>({
    mutationFn: checkInAttendance,
    onSuccess: (data, variables) => {
      // Invalidate both queries to trigger automatic refetch
      queryClient.invalidateQueries({ queryKey: ["attendance"] });

      // Call custom onSuccess if provided
      if (onSuccess) {
        onSuccess(data, variables);
      }
    },
    onError,
  });
}

export function useCheckOut({
  onSuccess,
  onError,
}: {
  onSuccess?: (data: CheckInResponse, variables: CheckInRequest) => void;
  onError?: (error: Error) => void;
} = {}) {
  const queryClient = useQueryClient();

  return useMutation<CheckInResponse, Error, CheckInRequest>({
    mutationFn: checkOutAttendance,
    onSuccess: (data, variables) => {
      // Invalidate both queries to trigger automatic refetch
      queryClient.invalidateQueries({ queryKey: ["attendance"] });

      // Call custom onSuccess if provided
      if (onSuccess) {
        onSuccess(data, variables);
      }
    },
    onError,
  });
}

export function useAttendanceStatus(enabled = true) {
  return useQuery<AttendanceStatusResponse, Error>({
    queryKey: ["attendanceStatus"],
    queryFn: async () => {
      const data = await getAttendanceStatus();
      return data;
    },
    enabled,
    refetchOnWindowFocus: false,
  });
}

import { approveAttendance } from "@/lib/api/attendance/attendanceApi";
import { ApproveAttendanceResponse } from "@/types/attendance";

export function useApproveAttendance({
  onSuccess,
  onError,
}: {
  onSuccess?: (
    data: ApproveAttendanceResponse,
    variables: { attendanceId: number; status: number; remarks: string }
  ) => void;
  onError?: (error: Error) => void;
} = {}) {
  const queryClient = useQueryClient();

  return useMutation<
    ApproveAttendanceResponse,
    Error,
    { attendanceId: number; status: number; remarks: string }
  >({
    mutationFn: async ({ attendanceId, status, remarks }) =>
      await approveAttendance(attendanceId, { status, remarks }),

    onSuccess: (data, variables) => {
      // ✅ Refresh attendance list automatically
      queryClient.invalidateQueries({ queryKey: ["attendance"] });

      if (onSuccess) onSuccess(data, variables);
    },

    onError,
  });
}
import { getApprovalStatuses } from "@/lib/api/attendance/attendanceApi";
import { ApprovalStatusResponse } from "@/types/attendance";

export function useApprovalStatuses(enabled = true) {
  return useQuery<ApprovalStatusResponse, Error>({
    queryKey: ["approvalStatuses"],
    queryFn: async () => {
      const data = await getApprovalStatuses();
      return data;
    },
    enabled,
    refetchOnWindowFocus: false,
  });
}
