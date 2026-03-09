import { ArrowDownLeft } from "lucide-react";
import { TaskItem, WorkDoneItem } from "../types/workdone.types";


export const SUMMARY_ITEMS = [
  {
    title: "Total Work Done this Month",
    icon: (
      <ArrowDownLeft
        size={25}
        strokeWidth={2}
        className="text-orange-light-2 rounded-full"
      />
    ),
    bg: "bg-orange-light-1",
  },
  {
    title: "Work-Done Today",
  },
  {
    title: "Active Resources",
  },
  {
    title: "Active Sites Today(15/Jan/26)",
  },
  {
    title: "Total Cost",
  },
];

import { Column } from "@/types/tables";

import { StatusBadge } from "@/components/common/StatusBadge";
import { ColumnFilterValue, NumberFilterValue } from "@/types/filters";

export const workdoneTabs = [
  {
    id: "All Sites",
    label: "All Sites",
  
  },

  {
    id: "Completed",
    label: "Completed",
  },

  {
    id: "Pending",
    label: "Pending",
  },

  {
    id: "Unassigned",
    label: "Unassigned",
  },

  {
    id: "Work Done Submission",
    label: "Work Done Submission",
  },

  {
    id: "All Tasks",
    label: "All Tasks",
   
  },
];


export const WORK_STATUS_OPTIONS = [
  { value: 1, label: "OPEN" },
  { value: 2, label: "ACCEPTED" },
  { value: 3, label: "WIP" },
  { value: 4, label: "ACCESS ISSUE" },
  { value: 5, label: "COMPLETED" },
  { value: 6, label: "REVISIT" },
  { value: 7, label: "REJECTED" },
  { value: 8, label: "REASSIGNED" },
  { value: 9, label: "CANCELLED" },
];

export const FILTER_OPERATORS = [
  { value: "eq", label: "Equals" },
  { value: "neq", label: "Not Equals" },
  { value: "gt", label: "Greater Than" },
  { value: "gte", label: "Greater Than Or Equal" },
  { value: "lt", label: "Less Than" },
  { value: "lte", label: "Less Than Or Equal" },
  { value: "between", label: "Between" },
];
import { formatDisplayDate } from "../utils/helper";
export const workdoneColumns: Column<WorkDoneItem>[] = [
  {
    accessorKey: "start_date",
    header: "Start Date",
    sortable: true,
    cell: (row) => {return formatDisplayDate(row.start_date)},
  
  
    filterable: true,
    filterType: "date",
  },
  {
    accessorKey: "end_date",
    header: "End Date",
    sortable: true,
     cell: (row) => {return formatDisplayDate(row.end_date)},
    filterable: true,
    filterType: "date",
  },
  {
    accessorKey: "site_id",
    header: "Site ID",
    sortable: true,
    filterable: true,
    filterOption: [],
     filterType: "multi-select",
  },
  {
    accessorKey: "circle",
    header: "Circle",
    sortable: true,
    filterable: true,
    filterOption: [],
     filterType: "multi-select",
  },
  {
    accessorKey: "pm_name",
    header: "PM Name",
    sortable: true,
    filterable: true,
    filterOption: [],
     filterType: "multi-select", 
  },
  {
    accessorKey: "project",
    header: "Project",
    sortable: true,
    filterable: true,
    filterOption: [],
     filterType:"multi-select",
  },
  {
    accessorKey: "visit_no",
    header: "Visit No.",
    sortable: true,
    filterable: true,
    filterOption: FILTER_OPERATORS,
     filterType: "number", 
  },
  {
    accessorKey: "po_number",
    header: "PO Number",
    sortable: true,
    filterable: true,
    filterOption: [],
     filterType: "multi-select", 
  },
  {
    accessorKey: "status",
    header: "Status",
    sortable: true,
    filterable: true,
    filterOption: WORK_STATUS_OPTIONS,
    cell: (row) => {
      return <StatusBadge status={row.status || "Pending"} />;
    },
     filterType:"multi-select",
  },
  {
    accessorKey: "wd",
    header: "W.D",
    sortable: true,
    filterable: true,
    filterOption: FILTER_OPERATORS,
     filterType: "number", 
  },
  {
    accessorKey: "vendor",
    header: "Vendor",
    sortable: true,
    filterable: true,
    filterOption: FILTER_OPERATORS,
         filterType: "number", 
  },
  {
    accessorKey: "claim",
    header: "Claim",
    sortable: true,
    filterable: true,
    filterOption: FILTER_OPERATORS,
     filterType: "number", 
  },
  {
    accessorKey: "salary",
    header: "Salary",
    sortable: true,
    filterable: true,
    filterOption: FILTER_OPERATORS,
     filterType: "number", 
  },
  {
    accessorKey: "transport",
    header: "Transport",
    sortable: true,
    filterable: true,
    filterOption: FILTER_OPERATORS,
     filterType: "number", 
  },
  {
    accessorKey: "material",
    header: "Material",
    sortable: true,
    filterable: true,
    filterOption: FILTER_OPERATORS,
     filterType: "number", 
  },
  {
    accessorKey: "misc",
    header: "Misc",
    sortable: true,
    filterable: true,
    filterOption: FILTER_OPERATORS,
     filterType: "number", 
  },
  {
    accessorKey: "total_cost",
    header: "Total Cost",
    sortable: true,
    filterable: true,
    filterOption: FILTER_OPERATORS,
     filterType: "number", 
  },
  {
    accessorKey: "delta",
    header: "Delta",
    sortable: true,
    filterable: true,
    filterOption: FILTER_OPERATORS,
     filterType: "number", 
  },
];


export const defaultVisibleColumns = [
  "start_date",
  "end_date",
  "site_id",
  "circle",
  "pm_name",
  "project",
  "visit_no",
  "po_number",
  "status",
  "wd",
  "vendor",
  "claim",
  "salary",
  "transport",
  "material",
  "misc",
  "total_cost",
  "delta",
];



export const tasksColumns: Column<TaskItem>[] = [

{
accessorKey: "startDate",
header: "Start Date",
sortable: true,
    // filterable: true,
    // filterType: "date",
},

{
accessorKey: "employee",
header: "Employee",
sortable: true,
    filterable: true,
    filterOption: [],
  filterType: "multi-select",
},



{
accessorKey: "siteId",
header: "Site ID",
sortable: true,
    filterable: true,
    filterOption: [],
  filterType: "multi-select",
},
{
accessorKey: "poNumber",
header: "PO Number",
sortable: true,
    filterable: true,
    filterOption: [],
  filterType: "multi-select",
},

{
accessorKey: "visitNo",
header: "Visit No",
sortable: true,
    filterable: true,
    filterOption: FILTER_OPERATORS,
     filterType: "number", 
},

{
accessorKey: "project",
header: "Project",
sortable: true,
    filterable: true,
    filterOption: [],
  filterType: "multi-select",
},


{
accessorKey: "typeDisplay",
header: "Type",
sortable: true,
    filterable: true,
    filterOption: [],
  filterType: "multi-select",
},

{
accessorKey: "mainTypeStatus",
header: "Status",
sortable: true,
  filterable: true,
    filterOption: WORK_STATUS_OPTIONS,
  filterType: "multi-select",
  cell: (row: any) => (
      <StatusBadge status={row.mainTypeStatus} />
    ),
},
 

];
export const defaultVisibleTaskColumns = [

"startDate",
"employee",
"project",
"siteId",
"typeDisplay",
"mainTypeStatus",
"visitNo",
"poNumber"

];

export const NUMBER_FILTER_PARAM_MAP = {
  wd: "work_done_filter",
  claim: "claims_filter",
  salary: "salary_filter",
  transport: "transport_filter",
  material: "material_filter",
  misc: "misc_filter",
  total_cost: "total_cost_filter",
  delta: "net_value_filter",
    visit_no: "visit_no",
} as const;

export const NUMBER_FILTER_PARAM_MAP_Task = {
  visitNo: "visit_no",
} as const;

export const serializeNumberFilterValue = (
  value?: NumberFilterValue,
): string | undefined => {
  if (!value || !value.operator) return undefined;

  if (value.operator === "between") {
    if (
      value.value === undefined ||
      value.value === null ||
      value.valueTo === undefined ||
      value.valueTo === null
    ) {
      return undefined;
    }

    return JSON.stringify({
      operator: value.operator,
      value: value.value,
      value_max: value.valueTo,
    });
  }

  if (value.value === undefined || value.value === null) {
    return undefined;
  }

  return JSON.stringify({
    operator: value.operator,
    value: value.value,
  });
};

 export const getMultiSelectFilterValue = (value?: ColumnFilterValue) => {
  if (Array.isArray(value) && value.length) {
    return value.join(",");
  }
  return undefined;
};

export const workDoneExportFields = [
  "start_date",
  "end_date",
  "site_id",
  "circle",
  "pm",
  "project",
  "visit_number",
  "po_number",
  "status",
  "work_done",
  "vendor",
  "claims",
  "salary",
  "transport",
  "material",
  "misc",
  "total_cost",
  "delta",
  "assignee",
  "type",
  "activity",
  "wd_status",
  "activity_status",
  "amount",
];