import type { SummarySortField } from "@/features/attendance/summary/types/summary.types";

export const summaryColumns: { key: SummarySortField; label: string }[] = [
  { key: "circle", label: "Circle" },
  { key: "manager", label: "Reported Manager" },
  { key: "employee", label: "Employee Name" },
  { key: "absent", label: "Absent NA" },
];

export const defaultSummaryColumns: SummarySortField[] = [
  "employee",
  "manager",
  "circle",
  "absent",
];

export const summaryExportFields = [
  {
    key: "employee_name",
    label: "Employee Name",
    get: (r: any) => r.employee_name || "N/A",
  },
  {
    key: "circle",
    label: "Circle",
    get: (r: any) => r.circle || "N/A",
  },
  {
    key: "reporting_manager",
    label: "Reporting Manager",
    get: (r: any) =>
      r.reporting_manager?.name ? r.reporting_manager.name : "N/A",
  },
  {
    key: "total_working_days",
    label: "Total Working Days",
    get: (r: any) =>
      r.total_working_days !== undefined &&
      r.total_working_days !== null &&
      r.total_working_days !== ""
        ? r.total_working_days
        : "N/A",
  },
  {
    key: "days_present",
    label: "Present Days",
    get: (r: any) =>
      r.days_present !== undefined &&
      r.days_present !== null &&
      r.days_present !== ""
        ? r.days_present
        : "N/A",
  },
  {
    key: "days_absent",
    label: "Absent Days",
    get: (r: any) =>
      r.days_absent !== undefined &&
      r.days_absent !== null &&
      r.days_absent !== ""
        ? r.days_absent
        : "N/A",
  },
];

export type SummaryExportField = (typeof summaryExportFields)[number];
