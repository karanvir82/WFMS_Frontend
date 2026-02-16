import { Column } from "@/types/tables";

export type ActivityStatus = "Completed" | "Pending" | "NA";
export type WDStatus = "Submitted" | "Completed" | "Pending" | "NA";

export interface Activity {
  name: string;
  status: ActivityStatus;
  wd_status: WDStatus;
  wd_amount: number;
}
export interface WorkType {
  start_date: string;
  assignee: string;
  type: string;
  activities: Activity[];
}
export type WorkDoneStatus = "Completed" | "Pending";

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
  vendor?:string;
  claim?:string;
  salary?:string;
  transport?:string;
  material?:string;
  misc?:string;
  total_cost?:string;
  delta?:string;

  
  work_types: WorkType[];
}
export interface ExpandedRowItem {
    id: string; 
  start_date?: string;
  assignee?: string;
  type?: string;
  activity_name: string;
  status: ActivityStatus;
  wd_status: WDStatus;
  wd_amount: number;
  isFirstRow: boolean;
}
export const getExpandedRows = (
  record: WorkDoneItem
): ExpandedRowItem[] => {
  const rows: ExpandedRowItem[] = [];

  record.work_types.forEach((workType, wtIndex) => {
    workType.activities.forEach((activity, actIndex) => {
      rows.push({
        id: `${record.id}-${wtIndex}-${actIndex}`,  // 👈 UNIQUE ID

        start_date: actIndex === 0 ? workType.start_date : "",
        assignee: actIndex === 0 ? workType.assignee : "",
        type: actIndex === 0 ? workType.type : "",

        activity_name: activity.name,
        status: activity.status,
        wd_status: activity.wd_status,
        wd_amount: activity.wd_amount,
        isFirstRow: actIndex === 0,
      });
    });
  });

  return rows;
};

/////
export interface WorkDoneHeaderProps {
  onFilterChange: (filters: any) => void;
}
/////////////////
export interface WorkDoneTableProps {
  tabs: any[];
  activeTab: string | number;
  onTabChange: (tab: string | number) => void;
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
  checkedRows: Set<string | number>;
  handleCheckboxChange: (id: string | number) => void;
    // New props for selection
  selectedRows?: (string | number)[];
  handleRowSelect?: (id: string | number) => void;
  handleSelectAll?: (checked: boolean) => void;
  isRowSelectable?: (row: WorkDoneItem) => boolean;
}