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
  PaginatedAttendanceResponse,
} from "@/types/attendance";
import { getAttendanceStatus } from "@/lib/api/attendance/attendanceApi";

export function useAttendance(
  year?: number,
  month?: number,
  options?: {
    page?: number;
    page_size?: number;
    fetchAll?: boolean;
    enabled?: boolean;
  },
  callbacks: {
    onError?: (error: Error) => void;
    onSuccess?: (data: PaginatedAttendanceResponse) => void;
  } = {}
) {
  const {
    page = 1,
    page_size = 10,
    fetchAll = false,
    enabled = true,
  } = options || {};

  return useQuery<PaginatedAttendanceResponse, Error>({
    queryKey: ["attendance", year, month, page, page_size, fetchAll],
    queryFn: async () => {
      const data = await getAttendanceDetails(year, month, {
        page,
        page_size,
        fetchAll,
      });

      if (data.success && data.code === 200) {
        const records = data.data.records.map((record) => {
          // Handle null or empty checkout time safely
          const hasCheckout =
            record.checkout?.time &&
            record.checkout.time.trim() !== "" &&
            record.checkout.time !== null;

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
            clock_out: hasCheckout
              ? new Date(record.checkout.time!).toLocaleTimeString("en-US", {
                  // Use non-null assertion since we checked
                  hour: "2-digit",
                  minute: "2-digit",
                  hour12: true,
                })
              : "00:00",
            working_hours: record.work_hours || "00:00",
            apply_waiver: hasCheckout
              ? "Apply Waiver"
              : "Forget to mark evening attendance",
            status: record.status,
            can_hr_mark_attendance: record.can_hr_mark_attendance,
          };
        });

        return {
          records,
          totalCount: data.data.total_records,
          currentPage: data.data.page,
          totalPages: data.data.total_pages,
          pageSize: data.data.page_size,
        };
      }

      // Return empty structure if API call fails
      return {
        records: [],
        totalCount: 0,
        currentPage: page,
        totalPages: 0,
        pageSize: page_size,
      };
    },
    enabled,
    meta: callbacks,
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
