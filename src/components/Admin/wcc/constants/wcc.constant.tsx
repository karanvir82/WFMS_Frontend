import { ExportRow, WccTableItem } from "../types/wcc.types";
import { Column } from "@/types/tables"

import { StatusBadge } from "@/components/common/StatusBadge";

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

export const wccColumns: Column<WccTableItem>[] = [
  { accessorKey: "date", header: "Date", sortable: true },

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
  },

  {
    accessorKey: "work_done",
    header: "Work Done",
    sortable: true,
    filterable: true,
    filterType: "number",
  },

  {
    accessorKey: "wcc_submit_date",
    header: "WCC Submit Date",
    sortable: true,
  },

  {
    accessorKey: "wcc_receive_date",
    header: "WCC Receive Date",
    sortable: true,
  },

  {
  accessorKey: "wcc_status",
  header: "WCC Status",
  sortable: true,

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
  },

  {
    accessorKey: "remarks",
    header: "Remarks",
  },

  {
    accessorKey: "invoice_no",
    header: "Invoice No.",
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

