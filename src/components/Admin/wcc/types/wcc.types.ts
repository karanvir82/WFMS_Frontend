import { Column } from "@/types/tables";
import { ColumnFilterValue } from "@/types/filters";
import { ImportData } from "@/types/BulkUpload";
import { WCC_NUMBER_FILTER_PARAM_MAP } from "../constants/wcc.constant";

// WCC Status
export interface WccStatus {
  code: number;
  label: string;
}

// Site
export interface WccSite {
  work_site_id: number;
  site_uid: number;
  site_id: string;
  site_name: string;
}

// Invoice
export interface WccInvoice {
  invoice_no: string | null;
}
// Single Record
export interface WccRecord {
  wcc_id: number;
  wcc_bundle_id: number;
  wcc_sign_completion_dt: string;
  work_done: number;
  wcc_submit_date: string;
  wcc_recieve_date: string;
  wcc_status: WccStatus;
  wcc_no: string;
  wcc_recieving_amt: number;
  date: string;
  site: WccSite;
  remarks: string;
  invoice: WccInvoice;
}

// Client
export interface Client {
  id: string;
  name: string;
}

// Project
export interface Project {
  id: number;
  name: string;
}

// Circle
export interface Circle {
  id: number;
  name: string;
}

// PO Details
export interface WccPo {
  po_id: number;
  po_number: string;
  po_date: string;
  quantity: number;
  remaining_qty: number | null;
  used_qty: number | null;
  location: string;
  valid_from: string;
  valid_to: string;
  client_id: Client;
  project: Project;
  circle: Circle;
}

// Main Data Object
export interface WccData {
  page: number;
  page_size: number;
  total_count: number;
  total_records: number;
  total_pages: number;
  columns: string[];
  total_columns: number;
  default_columns: string[];
  po: WccPo;
  records: WccRecord[];
}

// Final API Response
export interface WccResponse {
  code: number;
  message: string;
  success: boolean;
  data: WccData;
}

export interface WccTableItem {
  id: number;
  wcc_bundle_id: number;
  date: string;
  site_id: string;
  site_name: string;
  work_site_id: number;
  sign_completion_date: string;
  work_done: number;

  wcc_submit_date: string;
  wcc_receive_date: string;

  wcc_status: string;
  wcc_status_code: number;

  wcc_no: string;
  wcc_receiving_amt: number;

  remarks: string;
  invoice_no: string;
}

export interface WccHeaderProps {
  poID?: number;
  filters: any;
  onFilterChange: (filters: any) => void;
  items?: {
    title: string;
    count: number | string;
    bg?: string;
    icon?: React.ReactNode;
  }[];
}

export interface WccTableProps {
  isLoading: boolean;
  tabs: { id: string; label: string }[];
  activeTab: string;
  onTabChange: (tabId: string) => void;
  data: WccTableItem[];
  columns: Column<WccTableItem>[];
  sortField: string | null;
  sortDirection: "asc" | "desc";
  onSort: (field: string) => void;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  pagination: any;
  isCustomizeOpen: boolean;
  setIsCustomizeOpen: (isOpen: boolean) => void;
  allColumns: Column<WccTableItem>[];
  visibleColumns: string[];
  setVisibleColumns: (columns: string[]) => void;
  selectedRows?: (string | number)[];
  columnFilters?: Record<string, ColumnFilterValue>;
  setColumnFilters?: React.Dispatch<
    React.SetStateAction<Record<string, ColumnFilterValue>>
  >;
  handleRowSelect?: (id: string | number) => void;
  handleSelectAll?: (checked: boolean) => void;
  isRowSelectable?: (row: WccTableItem) => boolean;
  onRowClick?: (row: WccTableItem) => void;
  onSubmit?: () => void;
  onCancel?: () => void;
  isSubmitting?: boolean;
  isDH?: boolean;
  isFinance?: boolean;
}

export interface UpdateWccStatusItem {
  // newly created WCC record id
  work_site_id: number;
  po_id: number;
  status: number;
  wcc_bundle_id: number;
  wcc_sign_completion_dt: string;
  wcc_recieve_date: string;
  wcc_no: string;
  wcc_recieving_amt: number;
  remarks: string;
}

export type UpdateWccStatusPayload = UpdateWccStatusItem[];

export interface postResponse {
  success: boolean;
  message: string;
  code: number;
  data: any;
}

export type UseWccTableParams = {
  rawData?: any;
  initialPage?: number;
  initialPageSize?: number;
  initialSortField?: keyof WccTableItem;
  initialSortDirection?: "asc" | "desc";
  activeTab: string | number;
};

export interface WccFilter {
  page?: number;
  limit?: number;
  from_date?: string;
  date?: string;
  to_date?: string;
  date_filter?: string;
  site_id?: string;
  wcc_status?: string;
  columns?: string;
  is_all?: boolean;
  view_type?: string;
  work_done_filter?: string;
  wcc_recieving_amt_filter?: string;
  sign_completion_date?: string | null;
  wcc_submit_date?: string | null;
  wcc_recieve_date?: string | null;
  is_export?: boolean;
  

}
export type ExportRow = {
  wcc_bundle_id: string;
  po_number: string;
  site_id: string;
  type: string;
  activity: string;
  wcc_status: string;
  wcc_sign_completion_date: string;
  wcc_recive_date: string;
  wcc_no: string;
  wcc_recieving_amt: string;
  remarks: string;
};

export interface UploadResponse {
  data: {
    file_id: string;
    required_columns: string[];
    optional_columns: string[];
    mapped_columns: Record<string, string>;
    file_columns: string[];
  };
  message: string;
  success: boolean;
  code: number;
}

export interface PreviewResponse {
  data: {
    file_id: string;
    ready_to_insert: number;
    total_rows: number;
    skipped_rows: number;
    unmapped_columns: string[];
    logs: any[];
    error_rows: number;
    duplicate_rows: number;
    mapped_columns: Record<string, string>;
  };
  message: string;
  success: boolean;
  code: number;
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
export type WccNumberFilterParamKey =
  (typeof WCC_NUMBER_FILTER_PARAM_MAP)[keyof typeof WCC_NUMBER_FILTER_PARAM_MAP];
