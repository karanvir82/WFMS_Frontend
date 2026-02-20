import type { ReactNode } from "react";

import type { Column } from "@/types/tables";

export interface SummarySubExpense {
  type: string;
  amount: number;
  amount_per_site: number;
}

export interface SummaryRecord {
  id: number;
  date: string;
  site_id: string;
  from: string;
  to: string;
  amount: number;
  sites: string[];
  status: string;
  sub_expenses?: SummarySubExpense[];
  employee: string;
}

export interface SummaryClaimItem {
  id: number | string;
  date: string;
  site_id: string;
  from: string;
  to: string;
  amount: number;
  status: string;
  sites: string[];
  sub_expenses?: SummarySubExpense[];
  employee_name: string;
}

export interface SummaryFilters {
  date_filter?: string;
  from_date?: string;
  to_date?: string;
  keyword?: string;
}

export interface EmployeeListItem {
  id: number | string;
  employee: string;
  originalData: unknown;
}

export type SortField = keyof SummaryRecord;
export type SortDirection = "asc" | "desc";

export interface ReimbursementSummaryContainerProps {}

export interface SummaryHeaderProps {
  onOpenReimbursement: () => void;
  onOpenDisbursement: () => void;
}

export interface SummaryTableProps {
  data: SummaryRecord[];
  columns: Column<SummaryRecord>[];
  isLoading: boolean;
  sortField: SortField;
  sortDirection: SortDirection;
  onSort: (field: string) => void;
  renderExpandedRow: (record: SummaryRecord) => ReactNode;
  pagination: {
    currentPage: number;
    totalCount: number;
    pageSize: number;
    totalPages: number;
    onPageChange: (page: number) => void;
    onPageSizeChange: (size: number) => void;
  };
  onCustomizeColumns: () => void;
}

export interface SummaryModalsProps {
  isColumnModalOpen: boolean;
  onCloseColumnModal: () => void;
  columns: Array<{ key: string; label: string }>;
  selectedColumns: string[];
  onSaveColumns: (columns: string[]) => void;
}

export interface SummaryExpandedRowProps {
  record: SummaryRecord;
}

export interface SummaryHistoryPopupProps {
  isOpen: boolean;
  onClose: () => void;
}
