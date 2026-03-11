import { Column } from "@/types/tables";
import { ColumnFilterValue } from "@/types/filters";
import { NUMBER_FILTER_PARAM_MAP, NUMBER_FILTER_PARAM_MAP_Task } from "../constants/workdone.constant";

export type ActivityStatus = string;
export type WDStatus =string;

export interface UIActivity {
  id: number;
  work_assignment_id: number;
  name: string;
  status: ActivityStatus;
  wd_status: WDStatus;
  wd_amount: number;
}
export interface UIWorkType {
  start_date: string;
  assignee: string;
  type: string;
  activities: UIActivity[];
}
export type WorkDoneStatus =

  string;

export interface WorkDoneItem {
  id: number;
  start_date: string;
  end_date: string;
  site_id: string;
  circle: string;
  pm_name: string;
  project: string;
  visit_no: number;
  po_number: string;
  status?: WorkDoneStatus;
  wd?: number; // total WD for the row
  vendor?: string;
  claim?: string;
  salary?: string;
  transport?: string;
  material?: string;
  misc?: string;
  total_cost?: string;
  delta?: string;

  work_types: UIWorkType[];
}
export interface ExpandedRowItem {
  id: number;
  work_assignment_id: number;
  start_date?: string;
  assignee?: string;
  type?: string;
  activity_name: string;
  status: ActivityStatus;
  wd_status: WDStatus;
  wd_code?: string;
  wd_amount: number;
  isFirstRow: boolean;
}

export interface WorkDoneHeaderProps {
  onFilterChange: (filters: any) => void;
  filters: any; 
  summaryData?: {
    total_wd_this_month: number;
    wd_today: number;
    active_resources: number;
    active_site_today: number;
    total_cost: number;
    total_wd_icon?: React.ReactNode;
    total_wd_bg?: string;
  };
  // Optional prepared items array for the summary section (overrides summaryData)
  summaryItems?: any[];
  canView?: boolean;
}
/////////////////
export interface WorkDoneTableProps {
  tabs: any[];
  activeTab: string ;
  onTabChange: (tab: string ) => void;
  data: WorkDoneItem[];
  columns: Column<WorkDoneItem>[];
  sortField: string | null;
  sortDirection: "asc" | "desc";
  onSort: (field: string) => void;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  pagination: any;
  isCustomizeOpen: boolean;
  setIsCustomizeOpen: (value: boolean) => void;
  allColumns: Column<WorkDoneItem>[];
  visibleColumns: string[];
  setVisibleColumns: (cols: string[]) => void;
  columnFilters?: Record<string, ColumnFilterValue>;
  setColumnFilters?: React.Dispatch<
    React.SetStateAction<Record<string, ColumnFilterValue>>
  >;
  checkedRows: {
    work_site_id: number;
    work_assignment_id: number;
  }[];

  handleCheckboxChange: (
    workSiteId: number,
    workAssignmentId: number,
    checked: boolean,
  ) => void;
  // New props for selection
  selectedRows?: (string | number)[];
  handleRowSelect?: (id: string | number) => void;
  handleSelectAll?: (checked: boolean) => void;
  isRowSelectable?: (row: WorkDoneItem) => boolean;
  onSubmit?: (siteId?: number) => void;
  isSubmitting?: boolean;
  submittingSiteId?: number | null;
  isLoading?: boolean;
  handleCancel?: () => void;
  onRowSubmit?: () => void;
  rowSubmitting?: boolean;
  onRevert?: (siteId?: number) => void;
  reverting?: boolean;
  revertingSiteId?: number | null;
          date_filter?:string;
    from_date?:string;
    to_date?:string;
    isPM?:boolean;
    isDH?:boolean
    handleCancelExpanded?:()=>void;
}

// ===== Common Types =====

export interface Status {
  code: number;
  label: string;
}

export interface AmountStatus {
  amount: number;
  status: Status;
}

export interface CostClaim {
  claimed_amount: number;
  disbursed_amount: number;
}

export interface Vendor {
  id: number;
  name: string;
  total_cost: number;
}

export interface Activity {
  id: number;
  work_assignment_id: number;
  name: string;
  status?: Status;
  work_done?: AmountStatus;
}

export interface WorkType {
  id: number;
  name: string;
  activities: Activity[];
}

export interface AssignedBy {
  id: number;
  name: string;
}

export interface Assignee {
  id: number;
  name: string;
  start_date: string;
  type: WorkType[];
  vendor: Vendor | null;
  claims: CostClaim | null;
  total_salary_cost: number;
  transport: CostClaim | null;
  material: CostClaim | null;
  misc: number;
  total_cost: number;
  net_value: number;
  assigned_by: AssignedBy | null;
}

export interface Unassigned {
  type: WorkType[];
  vendor: Vendor | null;
  claims: CostClaim | null;
  total_salary_cost: number;
  transport: CostClaim | null;
  material: CostClaim | null;
  misc: number;
  total_cost: number;
  net_value: number;
  assigned_by: AssignedBy | null;
}

export interface Project {
  id: number;
  client: number;
  name: string;
}

export interface Circle {
  id: number;
  name: string;
}

export interface PM {
  id: number;
  name: string;
}

export interface PO {
  id: number;
  po_number: string;
}

// ===== Work Record =====

export interface WorkAssignmentRecord {
  work_site_id: number;
  site_uid: number;
  site_id: string;
  site_name: string;
  po: PO;
  project: Project;
  circle: Circle;
  pm: PM;
  start_date: string;
  end_date: string;
  visit_no: number;
  created_at: string;
  updated_at: string;
  work_done: number;
  vendor: Vendor;
  claims: CostClaim;
  total_salary_cost: number;
  transport: CostClaim;
  material: CostClaim;
  misc: number;
  total_cost: number;
  net_value: number;
  status: Status;
  assignee: Assignee[];
  unassigned: Unassigned[];
}

// ===== Main Data =====

export interface WorkAssignmentData {
  page: number;
  page_size: number;
  total_count: number;
  total_records: number;
  total_pages: number;
  currency: string;
  total_wd_this_month: {
     "completed_sites_work_done": number,
            "submitted_sites_work_done": number
  };
  wd_today:{
            "completed_sites_work_done": number,
            "submitted_sites_work_done": number
        },
  active_resources: number;
  active_site_today: number;
  total_cost: {
            "completed_sites_total_cost": 0.0,
            "submitted_sites_total_cost": 0.0
        },
  columns: string[];
  total_columns: number;
  default_columns: string[];
  records: WorkAssignmentRecord[];
}

// ===== Final API Response =====

export interface WorkAssignmentResponse {
  code: number;
  message: string;
  success: boolean;
  data: WorkAssignmentData;
}

//// submission /mv
export interface SubmitWorkDonePayload {
  work_assignment_id: number;
}

export interface postResponse {
  success: boolean;
  message: string;
  code: number;
  data: any;
}

export interface WDSubmissionLockAssignment {
  id: number;
}

export interface WDSubmissionLockItem {
  work_site_id: number;
  work_assignment_id: WDSubmissionLockAssignment[];
}
 
export type WDSubmissionLockPayload = WDSubmissionLockItem[];
export type WDSubmissionRevertPayLoad=WDSubmissionLockItem;

export interface TaskItem {
  id: number;
  startDate: string;
  employee: string;
  signIn: string;
  signOut: string;
  siteId: string;
  visitNo: string;
  poNumber: string;
  project: string;
  mainTypeStatus: string;
  typeDisplay: string;
  allSubTypes: any[];
}
 export interface TasksTableSectionProps {
  data: any[];
  columns: Column<any>[];
  sortField: string | null;
  sortDirection: "asc" | "desc";
  onSort: (field: string) => void;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  pagination: any;
  isCustomizeOpen: boolean;
  setIsCustomizeOpen: (value: boolean) => void;
  allColumns: Column<any>[];
  visibleColumns: string[];
  setVisibleColumns: (cols: string[]) => void;
  isLoading: boolean;
          date_filter?:string;
    from_date?:string;
    to_date?:string;
  columnFilters?: Record<string, ColumnFilterValue>;
  setColumnFilters?: React.Dispatch<
    React.SetStateAction<Record<string, ColumnFilterValue>>
  >;
}
export interface TasksContentProps {
  date_filter?: string;
  from_date?: string | null;
  to_date?: string | null;
}

export interface WorkDoneFilters {
  page?: number;
  page_size?: number;
is_export?: boolean;
  from_date?: string | null;
  to_date?: string | null;
  date_filter?: string | null;

  employee_id?: string | null;
  assigned_by?: string | null;
  project_id?: string | null;
  site_id?: string | null;
    circle_id?:string|null;
  type_id?: string | null;
  activity_id?: string | null;
po_id?:string|null;
  status?: string | null;

  columns?: string | null;

  is_all?: boolean;

  view_type?: string | null;
  start_date?:string|null;
  end_date?:string|null;
  work_done_filter?: string | null;
  salary_filter?: string | null;
  total_cost_filter?: string | null;
  transport_filter?: string | null;
  material_filter?: string | null;
  misc_filter?: string | null;
  claims_filter?: string | null;
  net_value_filter?: string | null;
}
 export type NumberFilterParamKey =
  (typeof NUMBER_FILTER_PARAM_MAP)[keyof typeof NUMBER_FILTER_PARAM_MAP];

  
 export type NumberFilterParamKeyTask =
  (typeof NUMBER_FILTER_PARAM_MAP_Task)[keyof typeof NUMBER_FILTER_PARAM_MAP_Task];