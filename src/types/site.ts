export interface Site {
  id: number;
  site_id: string;
  name: string;
  po: {
    id: number;
    po_number: string;
  }[];
  address: string;
  latitude?: number | null;
  longitude?: number | null;
  circle: {
    id: number;
    code: string;
    name: string;
  } | null;
  project: {
    id: number;
    name: string;
  } | null;
  is_active: number;
  added_by: {
    id: number;
    name: string;
  } | null;
  created_at: string;
}

export interface SiteData {
  page: number;
  page_size: number;
  total_count: number;
  total_records: number;
  total_pages: number;
  sites: Site[];
}

export interface SiteResponse {
  code: number;
  message: string;
  data: SiteData;
  success: boolean;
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

export interface ImportPayload {
  file_id: string;
  mapped_columns: Record<string, string>;
}

export interface ImportResponse {
  code: number;
  message: string;
  success: boolean;
  data: any;
}

import type { ImportData } from "./BulkUpload";
export interface PreviewRowProps {
  label: string;
  sectionKey: string;
  openSection: string | null;
  toggleSection: (key: string) => void;
  details: any;
  previewData: ImportData;
}