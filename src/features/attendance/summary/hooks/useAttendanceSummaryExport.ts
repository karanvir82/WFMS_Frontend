import { summaryExportFields } from "@/features/attendance/summary/constants/summary.constants";
import type {
  SummaryExportParams,
  UseAttendanceSummaryExportOptions,
} from "@/features/attendance/summary/types/summary.types";
import { useExportHandler } from "@/shared/export/hooks/useExportHandler";

export const useAttendanceSummaryExport = ({
  fetchSummary,
  onClose,
}: UseAttendanceSummaryExportOptions) => {
  return useExportHandler({
    fetchDataFn: ({ from_date, to_date }) =>
      fetchSummary({
        page: 1,
        limit: 10000,
        is_all: true,
        is_export: true,
        from_date,
        to_date,
      } as SummaryExportParams),
    exportFields: summaryExportFields,
    fileNameBase: "attendance-summary",
    onClose,
  });
};
