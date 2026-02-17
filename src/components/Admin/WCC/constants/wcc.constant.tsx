import { ArrowDownLeft } from "lucide-react";
import { WccRecord } from "../types/wcc.types";
import { Column } from "@/types/tables";
import { getWccStatusColor } from "./status.color";

export const mockData: WccRecord[] = [
  {
    id: 1,
    date: "06-07-2025",
    site_id: "NOKIA-HR-JIO-RF",
    sign_completion_date: "6/1/25 2:42",
    work_done: 2000,
    status: "Ready for Submission",
  },
  {
    id: 2,
    date: "06-07-2025",
    site_id: "ERIC-HP-AIR-5G",
    sign_completion_date: "6/1/25 2:42",
    work_done: 4000,
    wcc_submit_date: "16/10/25",
    status: "Submit",
  },
  {
    id: 3,
    date: "06-07-2025",
    site_id: "NOKIA-HR-JIO-RF",
    sign_completion_date: "6/1/25 2:42",
    work_done: 2500,
    wcc_submit_date: "16/10/25",
    wcc_receive_date: "16/1/26",
    status: "Accepted",
    grn_no: "58761234",
    rec_amount: 2500,
  },
  {
    id: 4,
    date: "06-07-2025",
    site_id: "NOKIA-HR-JIO-RF",
    sign_completion_date: "6/1/25 2:42",
    work_done: 2000,
    status: "Ready for Submission",
  },
  {
    id: 5,
    date: "06-07-2025",
    site_id: "ERIC-HP-AIR-5G",
    sign_completion_date: "6/1/25 2:42",
    work_done: 4000,
    wcc_submit_date: "16/10/25",
    status: "Submit",
  },
  {
    id: 6,
    date: "06-07-2025",
    site_id: "NOKIA-HR-JIO-RF",
    sign_completion_date: "6/1/25 2:42",
    work_done: 2500,
    wcc_submit_date: "16/10/25",
    wcc_receive_date: "16/1/26",
    status: "Accepted",
    grn_no: "58761234",
    rec_amount: 2500,
  },
  {
    id: 7,
    date: "06-07-2025",
    site_id: "NOKIA-HR-JIO-RF",
    sign_completion_date: "6/1/25 2:42",
    work_done: 2000,
    status: "Ready for Submission",
  },
  {
    id: 8,
    date: "06-07-2025",
    site_id: "ERIC-HP-AIR-5G",
    sign_completion_date: "6/1/25 2:42",
    work_done: 4000,
    wcc_submit_date: "16/10/25",
    status: "Submit",
  },
  {
    id: 9,
    date: "06-07-2025",
    site_id: "NOKIA-HR-JIO-RF",
    sign_completion_date: "6/1/25 2:42",
    work_done: 2500,
    wcc_submit_date: "16/10/25",
    wcc_receive_date: "16/1/26",
    status: "Accepted",
    grn_no: "58761234",
    rec_amount: 2500,
  },

   {
    id: 10,
    date: "06-07-2025",
    site_id: "ERIC-HP-AIR-5G",
    sign_completion_date: "6/1/25 2:42",
    work_done: 4000,
    wcc_submit_date: "16/10/25",
    status: "Reject",
  },
  {
    id: 11,
    date: "06-07-2025",
    site_id: "NOKIA-HR-JIO-RF",
    sign_completion_date: "6/1/25 2:42",
    work_done: 2500,
    wcc_submit_date: "16/10/25",
    wcc_receive_date: "16/1/26",
    status: "Reject with Amendment",
    grn_no: "58761234",
    rec_amount: 2500,
  },
  {
     id: 12,
    date: "06-07-2025",
    site_id: "NOKIA-HR-JIO-RF",
    sign_completion_date: "6/1/25 2:42",
    work_done: 2500,
    wcc_submit_date: "16/10/25",
    wcc_receive_date: "16/1/26",
    status: "Invoiced",
    grn_no: "58761234",
    rec_amount: 2500,
  }
];

export const SUMMARY_ITEMS =      [
          {
            title: "Client",
            count: "XYZ Pvt. Ltd.",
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
            title: "Circle",
            count: "Haryana",
          },
          {
            title: "Project",
            count: "NOKIA-HR-RF",
          },
          {
            title: "PO Date",
            count: "27/01/2026",
          },
          {
            title: "PO Number",
            count: "58",
          },
          {
            title: "Quantity",
            count: " 10 / 48",
          },
          {
            title: "Location",
            count: "Haryana",
          },
          {
            title: "Valid From",
            count: "10/04/2026",
          },
          {
            title: "Valid To",
            count: "10/04/2027",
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

export const wccColumns: Column<WccRecord>[] = [
{ accessorKey: "date", header: "Date", sortable: true },
    {
      accessorKey: "site_id",
      header: "Site ID",
      sortable: true,
      filterable: true,
      filterOption: tempFilterOptions,
    },
    {
      accessorKey: "sign_completion_date",
      header: "Sign Completion Date",
      sortable: true,
    },
    { accessorKey: "work_done", header: "Work Done", sortable: true },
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
      accessorKey: "status",
      header: "WCC Status",
      sortable: true,
       rowClassName: (row) =>
      row.status === "Invoiced" ? "text-text-gray-16 " : "",
      cell: (row) => {
        const color = getWccStatusColor(row.status);

        return <span className={`font-normal ${color}`}>{row.status}</span>;
      },
    },

    { accessorKey: "grn_no", header: "WCC/GRN No." },
    { accessorKey: "rec_amount", header: "WCC Rec Amt." },
    { accessorKey: "remarks", header: "Remarks" },
    { accessorKey: "invoice_no", header: "Invoice No." },
];


export const defaultVisibleColumns = [
    "date",
    "site_id",
    "sign_completion_date",
    "work_done",
    "wcc_submit_date",
    "wcc_receive_date",
    "status",
    "grn_no",
    "rec_amount",
    "remarks",
    "invoice_no",
  ]

  export const wccTabs= [
    { id: "Pending", label: "Pending" },
    { id: "Completed", label: "Completed" },
  ];