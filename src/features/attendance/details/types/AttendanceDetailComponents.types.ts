import type { ReactNode } from "react";
import type { AttendanceDetailAccessProps } from "@/features/attendance/details/types/AttendanceDetail.types";

export interface ApprovalDropdownProps {
  isOpen: boolean;
  selected: string;
  options: string[];
  isEnabled: boolean;
  selectedClassName: string;
  onToggle: () => void;
  onSelect: (statusName: string) => void;
  isModalOpen: boolean;
  selectedStatusName: string;
  selectedStatusClassName: string;
  remarks: string;
  onRemarksChange: (remarks: string) => void;
  onSubmit: () => void;
  onCancel: () => void;
  isSubmitting: boolean;
  userName: string;
  selectedDate: string;
}

export interface AttendanceDetailAccessGateProps {
  children: (accessProps: AttendanceDetailAccessProps) => ReactNode;
}

export interface EmployeeInfoCardProps {
  title: string;
  breadcrumbs: { label: string; href: string }[];
  user?: any;
  selectedDate?: string | null;
  approvalSlot?: ReactNode;
}

export interface HistoryPopoverProps {
  history: Array<{
    role?: string | null;
    status?: string | null;
    date?: string | null;
  }>;
}

export interface ReimbursementSectionProps {
  columns: any[];
  data: any[];
  onDataChange: (data: any[]) => void;
  isLoading: boolean;
  isPM: boolean;
  isDH: boolean;
  isDirty: boolean;
  isSubmitting: boolean;
  onSubmit: () => void;
  onCancel: () => void;
}

export interface SitesVisitListProps {
  workSites: any[];
  siteDistances: Record<number, number>;
  onSelectVisit: (visit: any) => void;
  onViewMap: (visit: any) => void;
}

export interface SliderToggleProps {
  value: boolean | null | undefined;
  onChange: (val: boolean) => void;
  disabled?: boolean;
  onStatusChange?: (typeId: number, status: 1 | 2) => void;
  typeId?: number;
  onRemarksChange?: (typeId: number, remarks: string) => void;
  currentRemarks?: string;
}

export interface TripMapSectionProps {
  tripKm: number;
  totalHours?: string | number | null;
  geoTrackingCoords: Array<{ lat: number; lng: number }>;
  siteSegments: Array<{
    siteId: number;
    siteName: string;
    start: { lat: number; lng: number };
    end: { lat: number; lng: number };
  }>;
  activeSiteId: number | null;
  onTripKmChange: (km: number) => void;
  onSiteDistanceChange: (siteId: number, km: number) => void;
}

export interface TypeActivityRow {
  id: number;
  index: number;
  name: string;
  activities: string;
  statusCode?: number | null;
  employeeRemarks: string;
  pmStatus?: number;
  dhStatus?: number;
  pmRemarks: string;
  dhRemarks: string;
  showCheckbox: boolean;
  isCheckboxDisabled: boolean;
  showPmSlider: boolean;
  showDhSlider: boolean;
  pmSliderValue: boolean | null;
  dhSliderValue: boolean | null;
  history: any[];
}

export interface TypeActivityTableProps {
  rows: TypeActivityRow[];
  checkedRows: number[];
  isHeaderChecked: boolean;
  isHeaderDisabled: boolean;
  onHeaderCheck: (checked: boolean) => void;
  onRowCheck: (id: number, checked: boolean) => void;
  onTypeStatusChange: (typeId: number, status: 1 | 2) => void;
  onTypeRemarksChange: (typeId: number, remarks: string) => void;
  typeRemarks: Record<number, string>;
  isActionLoading: boolean;
  isPM: boolean;
  isDH: boolean;
  isHR: boolean;
}
