import { createUploadStore } from "@/store/useUploadStore";
import {
  useBulkDisbursementUpload,
  useImportReimbursement,
  usePreviewReimbursementUpload,
} from "@/hooks/useReburismentForm";
import type { ReimbursementBulkUploadHook } from "../types/reimbursementBulkUpload.types";

const useReimbursementUploadStore = createUploadStore();

export const useReimbursementBulkUpload = (): ReimbursementBulkUploadHook => {
  const {
    step,
    selectedFile,
    uploadResponse,
    mappedColumns,
    previewData,
    setStep,
    setSelectedFile,
    setUploadResponse,
    setMappedColumns,
    setPreviewData,
    resetAll,
  } = useReimbursementUploadStore();

  const uploadMutation = useBulkDisbursementUpload();
  const previewMutation = usePreviewReimbursementUpload();
  const importMutation = useImportReimbursement();

  return {
    step,
    selectedFile,
    uploadResponse,
    mappedColumns,
    previewData,
    setStep,
    setSelectedFile,
    setUploadResponse,
    setMappedColumns,
    setPreviewData,
    resetAll,
    uploadMutation,
    previewMutation,
    importMutation,
  };
};
