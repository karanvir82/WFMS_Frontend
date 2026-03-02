import { ArrowDownLeft } from "lucide-react";
import { WorkDoneItem } from "../types/workdone.types";


export const SUMMARY_ITEMS = [
  {
    title: "Total Work Done this Month",
    count: "₹ 2,634,567",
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
    count: "₹ 63,456",
  },
  {
    title: "Active Resources",
    count: 63,
  },
  {
    title: "Active Sites Today(15/Jan/26)",
    count: 27,
  },
  {
    title: "Total Cost",
    count: "₹ 41***67",
  },
];

import { Column } from "@/types/tables";

import { StatusBadge } from "@/components/common/StatusBadge";

export const workdoneTabs = [
  {
    id: "All Sites",
    label: "All Sites",
    count: 27,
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
    count: 28,
  },
];


export const tempFilterOptions = [
  {
    label: "Option 1",
    value: "option1",
  },

  {
    label: "Option 2",
    value: "option2",
  },

  {
    label: "Option 3",
    value: "option3",
  },
];
export const WORK_STATUS_OPTIONS = [
  { value: "OPEN", label: "OPEN" },
  { value: "ACCEPTED", label: "ACCEPTED" },
  { value: "WIP", label: "WIP" },
  { value:"ACCESS ISSUE" , label: "ACCESS ISSUE" },
  { value: "COMPLETED", label: "COMPLETED" },
  { value: "REVISIT", label: "REVISIT" },
  { value: "REJECTED", label: "REJECTED" },
  { value: "REASSIGNED", label: "REASSIGNED" },
  { value: "CANCELLED", label: "CANCELLED" },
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
export const workdoneColumns: Column<WorkDoneItem>[] = [
  {
    accessorKey: "start_date",
    header: "Start Date",
    sortable: true,
    filterable: true,
    filterOption: tempFilterOptions,
  },
  {
    accessorKey: "end_date",
    header: "End Date",
    sortable: true,
    filterable: true,
    filterOption: tempFilterOptions,
  },
  {
    accessorKey: "site_id",
    header: "Site ID",
    sortable: true,
    filterable: true,
    filterOption: tempFilterOptions,
  },
  {
    accessorKey: "circle",
    header: "Circle",
    sortable: true,
    filterable: true,
    filterOption: tempFilterOptions,
  },
  {
    accessorKey: "pm_name",
    header: "PM Name",
    sortable: true,
    filterable: true,
    filterOption: tempFilterOptions,
  },
  {
    accessorKey: "project",
    header: "Project",
    sortable: true,
    filterable: true,
    filterOption: tempFilterOptions,
  },
  {
    accessorKey: "visit_no",
    header: "Visit No.",
    sortable: true,
    filterable: true,
    filterOption: FILTER_OPERATORS,
  },
  {
    accessorKey: "po_number",
    header: "PO Number",
    sortable: true,
    filterable: true,
    filterOption: tempFilterOptions,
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
  },
  {
    accessorKey: "wd",
    header: "W.D",
    sortable: true,
    filterable: true,
    filterOption: FILTER_OPERATORS,
  },
  {
    accessorKey: "vendor",
    header: "Vendor",
    sortable: true,
    filterable: true,
    filterOption: FILTER_OPERATORS,
  },
  {
    accessorKey: "claim",
    header: "Claim",
    sortable: true,
    filterable: true,
    filterOption: FILTER_OPERATORS,
  },
  {
    accessorKey: "salary",
    header: "Salary",
    sortable: true,
    filterable: true,
    filterOption: FILTER_OPERATORS,
  },
  {
    accessorKey: "transport",
    header: "Transport",
    sortable: true,
    filterable: true,
    filterOption: FILTER_OPERATORS,
  },
  {
    accessorKey: "material",
    header: "Material",
    sortable: true,
    filterable: true,
    filterOption: FILTER_OPERATORS,
  },
  {
    accessorKey: "misc",
    header: "Misc",
    sortable: true,
    filterable: true,
    filterOption: FILTER_OPERATORS,
  },
  {
    accessorKey: "total_cost",
    header: "Total Cost",
    sortable: true,
    filterable: true,
    filterOption: FILTER_OPERATORS,
  },
  {
    accessorKey: "delta",
    header: "Delta",
    sortable: true,
    filterable: true,
    filterOption: FILTER_OPERATORS,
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



export const tasksColumns = [

{
accessorKey: "startDate",
header: "Start Date",
sortable: true,
},

{
accessorKey: "employee",
header: "Employee",
sortable: true,
    filterable: true,
    filterOption: [],
},



{
accessorKey: "siteId",
header: "Site ID",
sortable: true,
    filterable: true,
    filterOption: [],
},
{
accessorKey: "poNumber",
header: "PO Number",
sortable: true,
    filterable: true,
    filterOption: [],
},

{
accessorKey: "visitNo",
header: "Visit No",
sortable: true,
},

{
accessorKey: "project",
header: "Project",
sortable: true,
    filterable: true,
    filterOption: [],
},


{
accessorKey: "typeDisplay",
header: "Type",
sortable: true,
    filterable: true,
    filterOption: [],
},

{
accessorKey: "mainTypeStatus",
header: "Status",
sortable: true,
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