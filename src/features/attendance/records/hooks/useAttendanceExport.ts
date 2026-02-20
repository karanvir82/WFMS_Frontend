import { getAttendanceDetails } from "@/lib/api/attendance/attendanceApi";
import type { UseAttendanceExportOptions } from "../types/attendance.types";
import { useExportHandler } from "@/shared/export/hooks/useExportHandler";
import type { ExportField } from "@/shared/export/types/export.types";

export const useAttendanceExport = ({
  selectedYear,
  selectedMonth,
  onClose,
}: UseAttendanceExportOptions) => {
  const exportFields: ExportField[] = [
    {
      key: "date",
      label: "Date",
      get: (r: any) => (r.created_at ? r.created_at.split("T")[0] : "N/A"),
    },
    {
      key: "employee_name",
      label: "Employee Name",
      get: (r: any) => r.employee?.name || "N/A",
    },
    {
      key: "employee_code",
      label: "Employee Code",
      get: (r: any) => r.employee?.code || "N/A",
    },
    {
      key: "checkin_time",
      label: "Checkin Time",
      get: (r: any) =>
        r.checkin?.time ? r.checkin.time.replace("T", " ") : "N/A",
    },
    {
      key: "checkin_latitude",
      label: "Checkin Latitude",
      get: (r: any) =>
        r.checkin?.latitude !== undefined &&
        r.checkin?.latitude !== null &&
        r.checkin?.latitude !== ""
          ? r.checkin.latitude
          : "N/A",
    },
    {
      key: "checkin_logitude",
      label: "Checkin Logitude",
      get: (r: any) =>
        r.checkin?.logitude !== undefined &&
        r.checkin?.logitude !== null &&
        r.checkin?.logitude !== ""
          ? r.checkin.logitude
          : "N/A",
    },
    {
      key: "checkout_time",
      label: "Checkout Time",
      get: (r: any) =>
        r.checkout?.time ? r.checkout.time.replace("T", " ") : "N/A",
    },
    {
      key: "checkout_latitude",
      label: "Checkout Latitude",
      get: (r: any) =>
        r.checkout?.latitude !== undefined &&
        r.checkout?.latitude !== null &&
        r.checkout?.latitude !== ""
          ? r.checkout.latitude
          : "N/A",
    },
    {
      key: "checkout_logitude",
      label: "Checkout Logitude",
      get: (r: any) =>
        r.checkout?.logitude !== undefined &&
        r.checkout?.logitude !== null &&
        r.checkout?.logitude !== ""
          ? r.checkout.logitude
          : "N/A",
    },
    {
      key: "work_hours",
      label: "Work Hours",
      get: (r: any) =>
        r.work_hours !== undefined &&
        r.work_hours !== null &&
        r.work_hours !== ""
          ? r.work_hours
          : "N/A",
    },
  ];

  return useExportHandler({
    fetchDataFn: ({ from_date, to_date }) =>
      getAttendanceDetails(selectedYear, selectedMonth + 1, {
        from_date,
        to_date,
        fetchAll: true,
        is_export: true,
      }),
    exportFields,
    fileNameBase: "attendance",
    onClose,
  });
};
