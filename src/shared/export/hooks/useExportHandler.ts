import { useCallback } from "react";
import { toast } from "sonner";

import { exportFileHelper } from "@/shared/export/utils/exportFileHelper";
import type {
  ExportHookOptions,
  ExportParams,
} from "@/shared/export/types/export.types";

export const useExportHandler = <T>({
  fetchDataFn,
  exportFields,
  fileNameBase,
  onClose,
}: ExportHookOptions<T>) => {
  const handleConfirmExport = useCallback(
    async ({ from_date, to_date, file_type }: ExportParams) => {
      try {
        const response = await fetchDataFn({ from_date, to_date, file_type });
        const records = response?.data?.records || [];
        if (!records.length) {
          toast.error("No data found");
          return;
        }

        exportFileHelper({
          records,
          exportFields,
          fileType: file_type,
          fileNameBase,
        });

        toast.success("Exported successfully");
        onClose();
      } catch {
        toast.error("Export failed");
      }
    },
    [exportFields, fetchDataFn, fileNameBase, onClose]
  );

  return { handleConfirmExport };
};
