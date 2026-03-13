import { ExportRow, WccTableItem } from "../types/wcc.types";
import { Column } from "@/types/tables"

import { StatusBadge } from "@/components/common/StatusBadge";
import { ColumnFilterValue, NumberFilterValue } from "@/types/filters";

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
const wccStatusOptions = [
  { label: "NOT_READY", value: 0 },
  { label: "READY_FOR_SUBMISSION", value: 1 },
  { label: "SUBMITTED", value: 2 },
  { label: "ACCEPTED", value: 3 },
  { label: "REJECTED", value: 4 },
  { label: "REJECTED_WITH_AMENDMENT", value: 5 },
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

export const wccColumns: Column<WccTableItem>[] = [
  { accessorKey: "date", header: "Date", sortable: true ,
    filterable:true,
    filterType: "date",
  },

  {
    accessorKey: "site_id",
    header: "Site ID",
    sortable: true,
    filterable: true,
    filterOption: tempFilterOptions,
    filterType: "multi-select",
  },

  {
    accessorKey: "sign_completion_date",
    header: "Sign Completion Date",
    sortable: true,
    filterable:true,
    filterType: "date",
  },

  {
    accessorKey: "work_done",
    header: "Work Done",
    sortable: true,
    filterable: true,
    filterType: "number",
    filterOption: FILTER_OPERATORS,
       
  },

  {
    accessorKey: "wcc_submit_date",
    header: "WCC Submit Date",
    sortable: true,
        filterable:true,
    filterType: "date",
  },

  {
    accessorKey: "wcc_receive_date",
    header: "WCC Receive Date",
    sortable: true,
        filterable:true,
    filterType: "date",
  },

  {
  accessorKey: "wcc_status",
  header: "WCC Status",
  sortable: true,
 filterable: true,
    filterOption: wccStatusOptions,
    filterType: "multi-select",
  rowClassName: (row) =>
    row.wcc_status === "Invoiced" ? "text-text-gray-16" : "",

  cell: (row) => (
    <StatusBadge status={row.wcc_status} />
  ),
},


  {
    accessorKey: "wcc_no",
    header: "WCC/GRN No.",
  },

  {
    accessorKey: "wcc_receiving_amt",
    header: "WCC Rec Amt.",
    filterable: true,
    filterType: "number",
    filterOption: FILTER_OPERATORS,
        
  },

  {
    accessorKey: "remarks",
    header: "Remarks",
  },

  {
    accessorKey: "invoice_no",
    header: "Invoice No.",
      filterable: true,
    // filterOption: FILTER_OPERATORS,
    //      filterType: "number", 
  },
];
export const exportFields: (keyof ExportRow)[] = [
  "wcc_bundle_id",
  "po_number",
  "site_id",
  "type",
  "activity",
  "wcc_status",
  "wcc_sign_completion_date",
  "wcc_recive_date",
  "wcc_no",
  "wcc_recieving_amt",
  "remarks",
];
export const defaultVisibleColumns = [
  "date",
  "site_id",
  "sign_completion_date",
  "work_done",
  "wcc_submit_date",
  "wcc_receive_date",
  "wcc_status",
  "wcc_no",
  "wcc_receiving_amt",
  "remarks",
  "invoice_no",
];

export const wccTabs = [
  { id: "Pending", label: "Pending" },
  { id: "Completed", label: "Completed" },
];

export const WCC_NUMBER_FILTER_PARAM_MAP = {
  work_done: "work_done_filter",
  wcc_receiving_amt: "wcc_recieving_amt_filter",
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