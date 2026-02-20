import type { ReactNode } from "react";
import type { Dispatch, SetStateAction } from "react";
import type { AuthSessionStatus } from "@/hooks/useAuthSession";

import type { Column } from "@/types/tables";
import type {
  ClaimApiResponse,
  ClaimParams as ApiClaimParams,
  ReimbursementRecord as ReimbursementApiRecord,
} from "@/types/Reburisment";
import type { CreateClaimFormProps, ExpenseType } from "@/types/travelMode";

export type ClaimParams = ApiClaimParams;
export type ApiClaimResponse = ClaimApiResponse;
export type ApiReimbursementRecord = ReimbursementApiRecord;

export interface SubExpense {
  expense_id: number;
  site_no: string;
  type: string;
  amount: number;
  amount_per_site: number;
  approved_amount: number | undefined;
}

export interface ReimbursementRecord {
  id: number;
  date: string;
  employee_name: string;
  site_id: string;
  from: string;
  to: string;
  amount: number;
  approved_amount: number;
  status: string;
  sub_expenses?: SubExpense[];
  original?: ApiReimbursementRecord;
}

export type SelectedReimbursementRecord =
  | ReimbursementRecord
  | ApiReimbursementRecord;

export type SortField = keyof ReimbursementRecord;
export type SortDirection = "asc" | "desc";

export interface ReimbursementFilters {
  date_filter?: string;
  from_date?: string;
  to_date?: string;
  keyword?: string;
}

export interface ReimbursementHeaderProps {
  canCreateClaim: boolean;
  onAddClaim: () => void;
  onOpenSummary: () => void;
  onOpenDisbursement: () => void;
}

export interface ReimbursementTableProps {
  data: ReimbursementRecord[];
  columns: Column<ReimbursementRecord>[];
  isLoading: boolean;
  sortField: SortField | null;
  sortDirection: SortDirection;
  onSort: (field: string) => void;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onCustomizeColumns: () => void;
  renderExpandedRow: (record: ReimbursementRecord) => ReactNode;
  onRowClick: (record: ReimbursementRecord) => void;
  pagination: {
    currentPage: number;
    totalCount: number;
    pageSize: number;
    totalPages: number;
    onPageChange: (page: number) => void;
    onPageSizeChange: (size: number) => void;
  };
}

export interface ReimbursementExpandedRowProps {
  record: ReimbursementRecord;
  editableStatuses: string[];
  isFinance: boolean;
  isApproving: boolean;
  approvalInputRefs: React.MutableRefObject<Record<string, HTMLInputElement | null>>;
  onSubmitApproval: (record: ReimbursementRecord) => void;
}

export interface ReimbursementModalsProps {
  isSideFormOpen: boolean;
  onCloseForm: () => void;
  expenseType: ExpenseType | null;
  setExpenseType: Dispatch<SetStateAction<ExpenseType | null>>;
  formKey: number;
  showColumnModal: boolean;
  onCloseColumnModal: () => void;
  columns: Array<{ key: string; label: string }>;
  selectedColumns: string[];
  onSaveColumns: (columns: string[]) => void;
  isEditModalOpen: boolean;
  onCloseEditModal: () => void;
  isViewModalOpen: boolean;
  onCloseViewModal: () => void;
  selectedRecord: SelectedReimbursementRecord | null;
  modalPosition?: { top: number; right: number };
}

export type ReimbursementFormProps = CreateClaimFormProps;

export interface ReimbursementAccessGateProps {
  children: (params: {
    canView: boolean;
    canCreate: boolean;
    canEdit: boolean;
    canDelete: boolean;
    canApprove: boolean;
    hasFullAccess: boolean;
    sessionStatus: AuthSessionStatus;
    role: string;
  }) => ReactNode;
}

export interface ReimbursementAccessProps {
  canView: boolean;
  canCreate: boolean;
  canEdit: boolean;
  canDelete: boolean;
  canApprove: boolean;
  hasFullAccess: boolean;
  sessionStatus: AuthSessionStatus;
  role: string;
}
