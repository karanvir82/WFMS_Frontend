// utils/dataTransformer.ts

export const getExpandedRows = (record: WorkDoneItem): ExpandedRowItem[] => {
  const rows: ExpandedRowItem[] = [];

  record.work_types.forEach((workType) => {
    workType.activities.forEach((activity, actIndex) => {
    rows.push({
  id: activity.id,
    work_assignment_id:activity.work_assignment_id,
 


        start_date: actIndex === 0 ? workType.start_date : "",
        assignee: actIndex === 0 ? workType.assignee : "",
        type: actIndex === 0 ? workType.type : "",

        activity_name: activity.name,
        status: activity.status,
        wd_status: activity.wd_status,
        // wd_code: activity.wd_code,
        wd_amount: activity.wd_amount,
        isFirstRow: actIndex === 0,
      });
    });
  });

  return rows;
};

const formatWdStatus = (status?: string): WDStatus | string => {
  if (status && typeof status === "string") {
    const trimmed = status.trim();
    if (trimmed === "NOT_ADDED") return "NOT SUBMITTED FOR WCC"; // gray
    if (trimmed === "IN_DRAFT") return "READY FOR WCC SUBMISSION"; // orange/yellow
    if (trimmed === "SUBMITTED") return "SUBMITTED FOR WCC"; // blue
    if (trimmed === "REVERTED") return "RETURNED FOR CORRECTION"; // red
    return trimmed;
  }
  return status || "-";


  
};
import { 
  WorkAssignmentRecord, 
  WorkDoneItem,
  ActivityStatus,
  WDStatus, 
  ExpandedRowItem
} from "../types/workdone.types";

export const transformApiRecordToWorkDoneItem = (
  record: WorkAssignmentRecord
): WorkDoneItem => {
  const formatCurrency = (value?: number | null) => {
    if (value === null || value === undefined) return undefined;
    return `${Number(value).toLocaleString()}`;
  };

  const resolveClaimAmount = (claimValue: any) => {
    if (claimValue === null || claimValue === undefined) return undefined;
    if (typeof claimValue === "number") return claimValue;
    return claimValue?.claimed_amount ?? claimValue?.disbursed_amount;
  };
  // Transform assignees to work_types format
const work_types = record.assignee.flatMap((assignee) =>
  assignee.type.map((type, index) => ({
    start_date: index === 0 ? assignee.start_date : "",
    assignee: index === 0 ? assignee.name : "",
    type: type.name,
    activities: type.activities.map((activity) => ({
        id:activity.id,
          work_assignment_id:activity.work_assignment_id,
      name: activity.name,
      status: activity.status?.label as ActivityStatus || "NA",
      wd_status: formatWdStatus(activity.work_done?.status?.label),
      wd_amount: activity.work_done?.amount || 0,
    })),
  }))
);


  // Add unassigned work if any
if (record.unassigned && record.unassigned.length > 0) {
  record.unassigned.forEach((unassigned) => {
    unassigned.type.forEach((type, index) => {
      work_types.push({
        start_date: index === 0 ? record.start_date : "",
        assignee: index === 0 ? "Unassigned" : "",
        type: type.name,
        activities: type.activities.map((activity) => ({
               id:activity.id,
          work_assignment_id:activity.work_assignment_id,
          name: activity.name,
          status: activity.status?.label as ActivityStatus || "-",
         wd_status: formatWdStatus(activity.work_done?.status?.label),
          wd_amount: activity.work_done?.amount || 0,
        })),
      });
    });
  });
}


  return {
    id: record.work_site_id,
    start_date: record.start_date,
    end_date: record.end_date,
    site_id: record.site_id,
    circle: record.circle.name,
    pm_name: record.pm.name,
    project: record.project.name,
    visit_no: record.visit_no,
    po_number: record.po.po_number,
    status:formatWdStatus( record.status?.label) as 'Completed' | 'Pending' || '',
    wd: record.work_done,
    vendor: record.vendor?.name,
    claim: formatCurrency(resolveClaimAmount(record.claims)),
    salary: formatCurrency(record.total_salary_cost),
    transport: formatCurrency(record.transport?.claimed_amount),
    material: formatCurrency(record.material?.claimed_amount),
    misc: formatCurrency(record.misc),
    total_cost: formatCurrency(record.total_cost),
    delta: formatCurrency(record.net_value),
    work_types
  };
};

export const transformApiResponseToWorkDoneItems = (
  records: WorkAssignmentRecord[]
): WorkDoneItem[] => {
  return records.map(transformApiRecordToWorkDoneItem);
};

export const formatDisplayDate = (date?: string | Date | null) => {
  if (!date) return "";

  const d = new Date(date);

  const day = String(d.getDate()).padStart(2, "0");
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const year = d.getFullYear();

  return `${day}-${month}-${year}`;
};