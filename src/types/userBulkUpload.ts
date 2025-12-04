export interface BulkUploadResponse {
  status: boolean;
  message: string;
  data?: any; 
}
export interface ImportPayload {
  file_id: string;
  mapped_columns: Record<string, string>;
}

export interface PreviewLog {
  site_id: string;
  site_name: string;
  address: string;
  circle_code: string;
  project_name: string;
  latitude: number;
  longitude: number;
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