import type { ComponentType } from "react";
import type { UseMutationResult } from "@tanstack/react-query";

export type ExportFileType = "csv" | "xls";

export interface ExportParams {
  from_date: string;
  to_date: string;
  file_type: ExportFileType;
}

export interface ExportField<T = any> {
  key: string;
  label: string;
  get: (record: T) => any;
}

export interface ExportModalProps {
  open: boolean;
  onClose: () => void;
  onConfirm: (payload: ExportParams) => Promise<void> | void;
}

export interface ExportHookOptions<T = any> {
  fetchDataFn: (params: ExportParams) => Promise<any>;
  exportFields: ExportField<T>[];
  fileNameBase: string;
  onClose: () => void;
}

export interface ExportFileHelperOptions<T> {
  records: T[];
  exportFields: ExportField<T>[];
  fileType: ExportFileType;
  fileNameBase: string;
}

export interface ConfigureStepProps {
  selectedFile: File | null;
  onFileSelect: (file: File | null) => void;
  sampleFiles?: {
    csv?: string;
    xlsx?: string;
  };
  maxFileSize?: string;
  supportedFormats?: string;
  onDownloadReference?: () => Promise<void>;
  downloadButtonLabel?: string;
  title?: string;
  subtitle?: string;
  showSampleDownloads?: boolean;
}

export interface MapViewsStepProps {
  apiData: any;
  selectedFile: File | null;
  onMappingsReady: (mapped: Record<string, string>) => void;
  labelMap: Record<string, string>;
  redirectOnError?: string;
  sectionTitle?: string;
  fileLabel?: string;
}

export interface PreviewStepProps {
  previewData: any;
  onImport: (payload: any) => void;
  entityName?: string;
}

export interface PreviewRowProps {
  label: string;
  sectionKey: string;
  openSection: string | null;
  toggleSection: (key: string) => void;
  details: any;
  previewData: any;
}

export interface UploadWizardStep {
  id: number;
  label: string;
}

export interface UploadWizardProps {
  steps: UploadWizardStep[];
  currentStep: number;
  onStepChange: (step: number) => void;
  redirectPath: string;

  ConfigureStepComponent: ComponentType<any>;
  MapViewsStepComponent: ComponentType<any>;
  PreviewStepComponent: ComponentType<any>;

  selectedFile: File | null;
  uploadResponse: any;
  mappedColumns: Record<string, string>;
  previewData: any;

  onFileSelect: (file: File | null) => void;
  onUploadResponse: (data: any) => void;
  onMappedColumnsChange: (mapped: Record<string, string>) => void;
  onPreviewDataChange: (data: any) => void;
  onReset: () => void;

  uploadMutation: UseMutationResult<any, any, File>;
  previewMutation: UseMutationResult<any, any, any>;
  importMutation: UseMutationResult<any, any, any>;

  wizardTitle?: string;
  stepTitles?: Record<number, string>;
}
