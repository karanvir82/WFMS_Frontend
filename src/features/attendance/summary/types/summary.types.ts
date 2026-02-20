import type { EmployeeAttendanceCount } from "@/types/Summarize";
import type { ReactNode } from "react";
import type { AuthUserInfo } from "@/hooks/useAuthSession";
import type { AttendanceAccessProps } from "@/features/attendance/records/types/attendance.types";

export interface AttendanceSummaryAccessGateProps {
  children: (accessProps: AttendanceSummaryAccessProps) => ReactNode;
}

export interface AttendanceSummaryAccessProps extends AttendanceAccessProps {
  userInfo: AuthUserInfo;
}

export interface AttendanceSummaryRecord {
  id: number;
  circle: string;
  manager: string;
  employee: string;
  absent: string;
  originalData?: any;
}

export type SummaryExportFileType = "csv" | "xls";

export interface SummaryExportParams {
  page: number;
  limit: number;
  is_all: boolean;
  is_export: boolean;
  from_date: string;
  to_date: string;
}

export type SummarySortField =
  | "id"
  | "circle"
  | "manager"
  | "employee"
  | "absent";

export type SummarySortDirection = "asc" | "desc";

export interface SummaryContentProps {
  title: string;
  breadcrumbs: { label: string; href: string }[];
  onNavigateAttendance: () => void;
  fetchSummary: (params: SummaryExportParams) => Promise<any>;
  summaryData: {
    data?: {
      records?: any[];
    };
  } | null;
  isLoading: boolean;
  employeeAttendanceData: {
    data?: EmployeeAttendanceCount[];
  } | null;
  isEmployeeAttendanceLoading: boolean;
  onFilterChange: (filters: {
    date_filter?: string;
    from_date?: string;
    to_date?: string;
    keyword?: string;
  }) => void;
  currentPage: number;
  totalCount: number;
  itemsPerPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
}

export interface SummaryTableProps {
  records: AttendanceSummaryRecord[];
  isLoading: boolean;
  onRowClick: (record: AttendanceSummaryRecord) => void;
  showDetailView: boolean;
  currentPage: number;
  totalCount: number;
  itemsPerPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
}

export interface SummaryHeaderProps {
  title: string;
  showDetailView: boolean;
  isMenuOpen: boolean;
  isAttendanceDropdownOpen: boolean;
  onMenuToggle: () => void;
  onAttendanceDropdownToggle: () => void;
  onNavigateAttendanceClick: () => void;
  breadcrumbs: { label: string; href: string }[];
  onExportClick: () => void;
}

export interface SummarySidebarProps {
  employees: Array<{
    id: number;
    employee: string;
    originalData: EmployeeAttendanceCount;
  }>;
  isLoading: boolean;
  selectedEmployeeId?: number | null;
  onSelectEmployee: (employee: EmployeeAttendanceCount) => void;
}

export interface SummaryHeaderContainerProps {
  title: string;
  showDetailView: boolean;
  onNavigateAttendance: () => void;
  breadcrumbs: { label: string; href: string }[];
  fetchSummary: (params: SummaryExportParams) => Promise<any>;
}

export interface AttendanceSummaryContainerProps {
  accessProps: AttendanceSummaryAccessProps;
}

export interface UseAttendanceSummarySortingProps {
  records: AttendanceSummaryRecord[];
  sortField: SummarySortField | null;
  sortDirection: SummarySortDirection;
}

export interface SummaryFilters {
  date_filter?: string;
  from_date?: string;
  to_date?: string;
  keyword?: string;
}

export interface UseAttendanceSummaryFiltersOptions {
  onPageReset: () => void;
}

export interface UseAttendanceSummaryPaginationOptions {
  initialPage?: number;
  initialPageSize?: number;
}

export interface UseAttendanceSummaryExportOptions {
  fetchSummary: (params: SummaryExportParams) => Promise<any>;
  onClose: () => void;
}
