import type { ReactNode } from "react";
import type { AuthSessionStatus } from "@/hooks/useAuthSession";

export interface AttendanceAccessGateProps {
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

export interface AttendanceAccessProps {
  canView: boolean;
  canCreate: boolean;
  canEdit: boolean;
  canDelete: boolean;
  canApprove: boolean;
  hasFullAccess: boolean;
  sessionStatus: AuthSessionStatus;
  role: string;
}

export interface AttendanceHeaderProps {
  title: string;
  onSummarize: () => void;
  breadcrumbs: { label: string; href: string }[];
  months: string[];
  selectedYear: number;
  selectedMonth: number;
  tempSelectedYear: number;
  tempSelectedMonth: number;
  currentYear: number;
  currentMonth: number;
  isCalendarOpen: boolean;
  isYearDropdownOpen: boolean;
  isMonthDropdownOpen: boolean;
  onToggleCalendar: () => void;
  onToggleYearDropdown: () => void;
  onToggleMonthDropdown: () => void;
  onSelectYear: (year: number) => void;
  onSelectMonth: (month: number) => void;
  onApplyDateSelection: () => void;
  onCancelDateSelection: () => void;
  canCreate: boolean;
  hasFullAccess: boolean;
  isCheckedIn: boolean;
  dayCompleted: boolean;
  isProcessingAttendance: boolean;
  isLoading: boolean;
  onAttendanceClick: () => void;
  onExportClick: () => void;
}

export interface AttendanceCalendarOpenProps {
  months: string[];
  selectedYear: number;
  selectedMonth: number;
  tempSelectedYear: number;
  tempSelectedMonth: number;
  currentYear: number;
  currentMonth: number;
  isCalendarOpen: boolean;
  isYearDropdownOpen: boolean;
  isMonthDropdownOpen: boolean;
  onToggleCalendar: () => void;
  onToggleYearDropdown: () => void;
  onToggleMonthDropdown: () => void;
  onSelectYear: (year: number) => void;
  onSelectMonth: (month: number) => void;
  onApplyDateSelection: () => void;
  onCancelDateSelection: () => void;
}

export interface UseAttendanceCalendarOptions {
  selectedYear: number;
  selectedMonth: number;
  setSelectedYear: (year: number) => void;
  setSelectedMonth: (month: number) => void;
}

export interface AttendanceHeaderContainerProps {
  title: string;
  breadcrumbs: { label: string; href: string }[];
  onSummarize?: () => void;
  canView: boolean;
  canCreate: boolean;
  hasFullAccess: boolean;
  sessionStatus: AuthSessionStatus;
}

export interface AttendanceRecordsContainerProps {
  accessProps: AttendanceAccessProps;
}

export interface UseAttendanceCheckInOutOptions {
  canCreate: boolean;
  hasFullAccess: boolean;
  sessionStatus: AuthSessionStatus;
  isCheckedIn: boolean;
  dayCompleted: boolean;
  refetchAttendance?: () => Promise<unknown>;
  refetchAttendanceStatus?: () => Promise<unknown>;
}

export interface UseAttendanceTableOptions {
  selectedColumns: SortField[];
  selectedStatuses: Record<number, number>;
  selectedRowId: number | null;
  setSelectedRowId: (id: number | null) => void;
  searchQuery: string;
  role: string;
  statusOptions: StatusOption[];
  getStatusDisplay: (statusCode: number) => string;
  getStatusClasses: (statusCode: number) => string;
  isStatusDisabled: (
    currentStatusCode: number,
    optionStatusCode: number,
    record: AttendanceRecord
  ) => boolean;
  onStatusSelect: (
    record: AttendanceRecord,
    statusCode: number,
    statusName: string
  ) => void;
  onEdit: (record: AttendanceRecord) => void;
}

export interface UseAttendanceExportOptions {
  selectedYear: number;
  selectedMonth: number;
  onClose: () => void;
}

export interface AttendanceTableProps {
  records: AttendanceRecord[];
  isLoading: boolean;
  selectedColumns: SortField[];
  selectedStatuses: Record<number, number>;
  selectedRowId: number | null;
  searchQuery: string;
  sortField: SortField;
  sortDirection: SortDirection;
  onSort: (field: SortField) => void;
  onRowClick: (
    employeeId: number,
    date: string,
    recordId: number,
    action?: string,
    approvalStatus?: number
  ) => void;
  setSelectedRowId: (id: number | null) => void;
  role: string;
  statusOptions: StatusOption[];
  getStatusDisplay: (statusCode: number) => string;
  getStatusClasses: (statusCode: number) => string;
  isStatusDisabled: (
    currentStatusCode: number,
    optionStatusCode: number,
    record: AttendanceRecord
  ) => boolean;
  onStatusSelect: (
    record: AttendanceRecord,
    statusCode: number,
    statusName: string
  ) => void;
  onEdit: (record: AttendanceRecord) => void;
  onCustomizeColumns: () => void;
}

export interface AttendanceTableContainerProps {
  canView: boolean;
  canApprove: boolean;
  hasFullAccess: boolean;
  role: string;
}

export interface CustomStatusSelectProps {
  record: AttendanceRecord;
  currentStatus: number;
  dropdownEnabled: boolean;
  statusOptions: StatusOption[];
  getStatusDisplay: (statusCode: number) => string;
  getStatusClasses: (statusCode: number) => string;
  isStatusDisabled: (
    currentStatusCode: number,
    optionStatusCode: number,
    record: AttendanceRecord
  ) => boolean;
  onStatusSelect: (statusCode: number, statusName: string) => void;
}

export interface UpdateAttendanceStatusModalProps {
  isOpen: boolean;
  isEditMode: boolean;
  selectedRecord: AttendanceRecord | null;
  selectedStatus: string;
  statusOptions: StatusOption[];
  getStatusCodeFromName: (statusName: string) => number;
  getStatusClasses: (statusCode: number) => string;
  getStatusDisplay: (statusCode: number) => string;
  isStatusDisabled: (
    currentStatusCode: number,
    optionStatusCode: number,
    record: AttendanceRecord
  ) => boolean;
  onStatusSelect: (statusCode: number, statusName: string) => void;
  remarks: Record<number, string>;
  onRemarkChange: (attendanceId: number, remark: string) => void;
  onSubmit: () => void;
  onCancel: () => void;
}

export interface AttendanceRecord {
  id: number;
  date: string;
  employee_name: string;
  employee_id: number;
  clock_in: string;
  clock_out: string | null;
  working_hours: string;
  status: { code: number; label: string };
  can_hr_mark_attendance: boolean;
  action?: string;
  employee_remarks?: string | null;
  logs?: {
    PM?: {
      is_approved: boolean;
      status: number;
      remarks: string | null;
    };
    OPS?: {
      is_approved: boolean;
      status: number;
      remarks: string | null;
    };
    HR?: {
      is_approved: boolean;
      status: number;
      remarks: string | null;
    };
    ADMIN?: {
      is_approved: boolean;
      status: number;
      remarks: string | null;
    };
  };
}

export interface ApprovalStatus {
  code: number;
  name: string;
}

export type SortField =
  | "date"
  | "employee_name"
  | "clock_in"
  | "clock_out"
  | "working_hours"
  | "status"
  | "action";

export type SortDirection = "asc" | "desc";

export interface StatusOption {
  code: number;
  name: string;
}

