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
        return data.data.records.map((record) => ({
          id: record.id,
          date: new Date(record.created_at).toLocaleDateString("en-GB", {
            day: "2-digit",
            month: "2-digit",
            year: "2-digit",
          }),
          employee_name: `${record.employee.name} / ${record.employee.code}`,
          employee_id: record.employee.id,
          clock_in: new Date(record.checkin.time).toLocaleTimeString("en-US", {
            hour: "2-digit",
            minute: "2-digit",
            hour12: true,
          }),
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
          status: "pending",
          can_hr_mark_attendance: record.can_hr_mark_attendance,
        }));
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
