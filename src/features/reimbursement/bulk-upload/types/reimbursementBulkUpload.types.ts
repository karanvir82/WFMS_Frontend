import type { UseMutationResult } from "@tanstack/react-query";

export interface BulkUploadStep {
  id: number;
  label: string;
}

export interface ReimbursementBulkUploadConfig {
  steps: BulkUploadStep[];
  stepTitles: Record<number, string>;
  wizardTitle: string;
  redirectPath: string;
}

export interface ReimbursementBulkUploadHook {
  step: number;
  selectedFile: File | null;
  uploadResponse: any;
  mappedColumns: Record<string, string>;
  previewData: any;
  setStep: (step: number) => void;
  setSelectedFile: (file: File | null) => void;
  setUploadResponse: (data: any) => void;
  setMappedColumns: (mapped: Record<string, string>) => void;
  setPreviewData: (data: any) => void;
  resetAll: () => void;
  uploadMutation: UseMutationResult<any, any, File>;
  previewMutation: UseMutationResult<any, any, any>;
  importMutation: UseMutationResult<any, any, any>;
}
