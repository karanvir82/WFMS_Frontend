import type { Dispatch, SetStateAction } from "react";

import type { ReimbursementRow, TravelLogData } from "@/types/Reburisment";
import type { AuthUserInfo } from "@/hooks/useAuthSession";
import type { AttendanceAccessProps } from "@/features/attendance/records/types/attendance.types";

export type AttendanceDetailTabKey =
  | "material"
  | "type"
  | "reburisment"
  | "wwc"
  | "billing"
  | string
  | undefined;

export interface AttendanceDetailAccessProps extends AttendanceAccessProps {
  userInfo: AuthUserInfo;
}

export interface AttendanceDetailContainerProps {
  accessProps: AttendanceDetailAccessProps;
}

export interface WorkTypeHistoryItem {
  role: string;
  status: string;
  date: string;
}

export interface AttendanceApprovalDropdownState {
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

export interface AttendanceApprovalHookResult {
  approvalDropdown: AttendanceApprovalDropdownState;
}

export interface ReimbursementApprovalHookResult {
  columns: any[];
  tableData: ReimbursementRow[];
  setTableData: Dispatch<SetStateAction<ReimbursementRow[]>>;
  reimbursementLoading: boolean;
  isDirty: boolean;
  handleReimbursementSubmit: () => void;
  handleReimbursementCancel: () => void;
  reimbursementSubmitting: boolean;
}

export interface ReimbursementApprovalState {
  originalData: ReimbursementRow[];
  tableData: ReimbursementRow[];
  setTableData: Dispatch<SetStateAction<ReimbursementRow[]>>;
  isDirty: boolean;
  hasTravelLogChanges: (
    currentLogs?: TravelLogData[],
    originalLogs?: TravelLogData[]
  ) => boolean;
}
