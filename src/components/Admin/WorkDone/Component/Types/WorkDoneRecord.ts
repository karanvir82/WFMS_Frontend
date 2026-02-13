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
