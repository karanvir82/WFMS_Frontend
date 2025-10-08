import { useQuery } from "@tanstack/react-query";
import { getAttendanceDetails } from "@/lib/api/attendance/attendanceApi";
import { AttendanceRecord, AttendanceResponse } from "@/types/attendance";

export function useAttendanceInfo() {
  return useQuery<AttendanceRecord[], Error>({
    queryKey: ["attendanceDetails"],
    queryFn: async () => {
      const data: AttendanceResponse = await getAttendanceDetails();

      if (!data.success || data.code !== 200) {
        throw new Error(data.message || "Failed to fetch attendance details");
      }

      // ✅ Transform API response into frontend-friendly records
      return data.data.records.map((record) => ({
        id: record.id,
        employee_id: record.employee_id,
        employee_name: record.employee_name || `Employee ${record.employee_id}`,
        date: new Date(record.created_at).toLocaleDateString("en-GB", {
          day: "2-digit",
          month: "2-digit",
          year: "2-digit",
        }),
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
          : "Not marked",
        working_hours: record.work_hours || "0:00",
        apply_waiver: record.checkout?.time
          ? "Apply Waiver"
          : "Forget to mark evening attendance",
        status: record.status ? String(record.status) : "pending",
      }));
    },
  });
}
