import type { ReactNode } from "react";

import type { Column } from "@/types/tables";
import type { ExportFileType } from "@/shared/export/types/export.types";

export interface Employee {
  id: number;
  employee_name: string;
  employee_email: string;
}

export interface Manager {
  id: number;
  name: string;
}

export interface Circle {
  id: number;
  name: string;
  code: string;
}

export interface PaymentHistoryItem {
  amount_disbursed: number;
  remarks: string;
  disbursed_by: number;
  disbursed_at: string;
  pending_amount: number;
}

export interface DisbursementApiRecord {
  id: number;
  claim_unique_id: string;
  employee: Employee;
  reporting_manager: Manager;
  circle: Circle;
  total_amount: number;
  amount_disbursed: number;
  remarks: string;
  payment_history: PaymentHistoryItem[];
}

export interface DisbursementRecord {
  id: number;
  employee_name: string;
  reported_manager: string;
  circle: string;
  total_amount: number;
  paid_so_far: number;
  remarks: string;
  payment_history: PaymentHistoryItem[];
  original: DisbursementApiRecord;
}

export interface DisbursementApiResponse {
  code: number;
  message: string;
  success: boolean;
  data: {
    page: number;
    page_size: number;
    total_records: number;
    records: DisbursementApiRecord[];
  };
}

export interface DisbursementParams {
  page?: number;
  page_size?: number;
  date?: string;
  date_filter?: string;
  from_date?: string;
  to_date?: string;
  is_export?: boolean;
}

export interface DisbursementFilters {
  date_filter?: string;
  from_date?: string;
  to_date?: string;
  keyword?: string;
}

export interface DisbursePayload {
  amount_disbursed: number;
  remarks: string;
}

export type SortDirection = "asc" | "desc";
export type SortField = keyof DisbursementRecord;

export interface DisbursementContainerProps {}

export interface RowInputState {
  amount?: string;
  remarks?: string;
}

export interface DisbursementHeaderProps {
  onOpenReimbursement: () => void;
  onOpenSummary: () => void;
  onImport: () => void;
  onExport: () => void;
}

export interface DisbursementTableProps {
  data: DisbursementRecord[];
  columns: Column<DisbursementRecord>[];
  isLoading: boolean;
  sortField: SortField;
  sortDirection: SortDirection;
  onSort: (field: string) => void;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onCustomizeColumns: () => void;
  pagination: {
    currentPage: number;
    totalCount: number;
    pageSize: number;
    totalPages: number;
    onPageChange: (page: number) => void;
    onPageSizeChange: (size: number) => void;
  };
}

export interface DisbursementHistoryPopupProps {
  isOpen: boolean;
  onClose: () => void;
  data: DisbursementRecord | null;
  position: { top: number; left: number };
}

export interface DisbursementModalsProps {
  isExportModalOpen: boolean;
  onCloseExportModal: () => void;
  onConfirmExport: (payload: {
    from_date: string;
    to_date: string;
    file_type: ExportFileType;
  }) => Promise<void> | void;
  isColumnModalOpen: boolean;
  onCloseColumnModal: () => void;
  columns: Array<{ key: string; label: string }>;
  selectedColumns: string[];
  onSaveColumns: (columns: string[]) => void;
}

export interface DisbursementExportOptions {
  records: DisbursementApiRecord[];
  fileType: ExportFileType;
  fileNameBase: string;
}

export interface DisbursementPageState {
  popupData: { record: DisbursementRecord | null; pos: { top: number; left: number } };
  isPopupOpen: boolean;
}

export interface DisbursementRecordsPayload {
  records: DisbursementRecord[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export type DisbursementRenderer = (record: DisbursementRecord) => ReactNode;
