import type { SortField } from "@/features/attendance/records/types/attendance.types";

export const attendanceColumnConfigs: { key: SortField; label: string }[] = [
  { key: "date", label: "Date" },
  { key: "employee_name", label: "Employee Name" },
  { key: "clock_in", label: "Clock In" },
  { key: "clock_out", label: "Clock Out" },
  { key: "working_hours", label: "Working Hours" },
  { key: "action", label: "Status" },
  { key: "status", label: "Approval" },
];

export const attendanceMonths = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

export const getCurrentDateParts = () => {
  const now = new Date();
  return {
    currentYear: now.getFullYear(),
    currentMonth: now.getMonth(),
  };
};

export const attendanceSummaryRoute = "/admin/attendance/summarize";
