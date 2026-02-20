import { useMemo } from "react";

import type { AttendanceRecord } from "@/features/attendance/records/types/attendance.types";

export const useAttendanceDayCompletion = (
  attendanceRecords: AttendanceRecord[] | null | undefined
) => {
  const dayCompleted = useMemo(() => {
    if (!attendanceRecords || attendanceRecords.length === 0) return false;

    const today = new Date();
    const todayString = today.toISOString().split("T")[0];

    const todayRecord = attendanceRecords.find((record) => {
      if (!record.date) return false;

      const recordDate = new Date(record.date);
      if (isNaN(recordDate.getTime())) {
        return false;
      }

      const recordDateString = recordDate.toISOString().split("T")[0];
      const hasClockOut =
        record.clock_out &&
        record.clock_out.trim() !== "" &&
        record.clock_out !== null;

      return recordDateString === todayString && hasClockOut;
    });

    return !!todayRecord;
  }, [attendanceRecords]);

  return { dayCompleted };
};
