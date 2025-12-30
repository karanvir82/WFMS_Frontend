export interface BulkUploadResponse {
  status: boolean;
  message: string;
  data?: any; 
}
export type OnActFieldMap = Record<string, string>;

export interface ImportPayload {
  file_id: string;
  mapped_columns: Record<string, string>; 
  onact_field_map?: OnActFieldMap; 
}

export interface PreviewLog {
  po_number: string;
  company_name: string;
  gst_number: string;
  project_name: string;
  circle_code: string;
  po_date: string;
  quantity: string;
  valid_from: string;
  valid_to: string;
  location: string;
  type_name: string;
  activity_name: string;
  amount: string;
  error: string[];
  status: string;
  row_number: number;
}
export interface ImportData {
  file_id: string;
  total_rows: number;
  ready_to_insert: number;
  skipped_rows: number;
  error_rows: number;
  duplicate_rows: number;
  logs: PreviewLog[];
  mapped_columns: Record<string, string>; 
  unmapped_columns: string[];
  required_columns?: string[];
  optional_columns?: string[];
  file_columns?: string[];
  onact_field_map?: OnActFieldMap;
}
 
export interface ImportResponse {
  code: number;
  message: string;
  success: boolean;
  data: ImportData;
}

export interface PreviewStepProps {
  previewData: ImportData;
  onImport: (payload: any) => void;
}
export interface PreviewRowProps {
  label: string;
  sectionKey: string;
  openSection: string | null;
  toggleSection: (key: string) => void;
  details: any;
  previewData: ImportData;
} 

export interface MapViewsStepProps {
  apiData: {
    file_id: string;
    required_columns: string[];
    optional_columns: string[];
    mapped_columns: Record<string, string>;
    file_columns: string[];
  };
  selectedFile: File | null;
  onMappingsReady: (mapped: Record<string, string>) => void;
}