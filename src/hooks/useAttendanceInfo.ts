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

// Fix the useAttendance hook implementation
import { useMutation, useQueryClient } from "@tanstack/react-query";
export function useAttendance(
  year?: number,
  month?: number,
  options?: {
    page?: number;
    page_size?: number;
    fetchAll?: boolean;
    enabled?: boolean;
    date_filter?: string;
    from_date?: string;
    to_date?: string;
    keyword?: string;
  },
  callbacks: {
    onError?: (error: Error) => void;
    onSuccess?: (data: PaginatedAttendanceResponse) => void;
  } = {}
) {
  const {
    page = 1,
    page_size = 20,
    fetchAll = false,
    enabled = true,
    date_filter,
    from_date,
    to_date,
    keyword,
  } = options || {};

  return useQuery<PaginatedAttendanceResponse, Error>({
    queryKey: [
      "attendance",
      year,
      month,
      page,
      page_size,
      fetchAll,
      date_filter,
      from_date,
      to_date,
      keyword,
    ],
    queryFn: async () => {
      const data = await getAttendanceDetails(year, month, {
        page,
        page_size,
        fetchAll,
        date_filter,
        from_date,
        to_date,
        keyword,
      });

      if (data.success && data.code === 200) {
        const records: FormattedAttendance[] = data.data.records.map(
          (record) => {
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
              clock_in: record.checkin.time,
              clock_out: record.checkout.time,
              working_hours: record.work_hours || "00:00",
              apply_waiver: hasCheckout
                ? "Apply Waiver"
                : "Forget to mark evening attendance",
              status: record.status,
              approval_status: record.approval_status || 0,
              action: record.action || "",
              can_hr_mark_attendance: record.can_hr_mark_attendance,
              employee_remarks: record.employee_remarks,
              logs: record.logs, // This now matches the updated interface
            };
          }
        );

        return {
          records,
          totalCount: data.data.total_count,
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
    retry: false,
        refetchOnWindowFocus: false,
  });
}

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
    retry: false, 
    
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
    retry: false,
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
    retry: false,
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
    retry: false,
    
  });
}
import { getApprovalStatuses } from "@/lib/api/attendance/attendanceApi";
import { ApprovalStatusResponse } from "@/types/attendance";
import { stat } from "fs";

export function useApprovalStatuses(enabled = true) {
  return useQuery<ApprovalStatusResponse, Error>({
    queryKey: ["approvalStatuses"],
    queryFn: async () => {
      const data = await getApprovalStatuses();
      return data;
    },
    enabled,
    refetchOnWindowFocus: false,
    retry: false,
  });
}
