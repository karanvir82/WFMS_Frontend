import { ArrowDownLeft } from "lucide-react";
import { WorkDoneItem } from "../types/workdone.types";

export const mockWorkDoneData: WorkDoneItem[] = [
  // {
  //   id: 1,
  //   start_date: "06-07-2025",
  //   end_date: "06-07-2025",
  //   site_id: "NOKIA-HR-JIO-RF",
  //   circle: "Haryana",
  //   pm_name: "Rakesh",
  //   project: "NOKIA-HR-JIO-RF",
  //   visit_no: 8,
  //   po_number: "540078681",
  //   status: "Pending",
  //   wd: 8000,
  //   work_types: [
  //     {
  //       start_date: "06-07-2025",
  //       assignee: "Akshay",
  //       type: "Site Survey",
  //       activities: [
  //         {
  //           name: "Line of Sight (LOS) survey",
  //           status: "Completed",
  //           wd_status: "Submitted",
  //           wd_amount: 4000,
  //         },
  //         {
  //           name: "RF (Radio Frequency) survey",
  //           status: "Pending",
  //           wd_status: "Completed",
  //           wd_amount: 4000,
  //         },
  //       ],
  //     },
  //     {
  //       start_date: "06-07-2025",
  //       assignee: "Aditya",
  //       type: "Site Survey",
  //       activities: [
  //         {
  //           name: "Line of Sight (LOS) survey",
  //           status: "Completed",
  //           wd_status: "Submitted",
  //           wd_amount: 4000,
  //         },
  //         {
  //           name: "RF (Radio Frequency) survey",
  //           status: "Completed",
  //           wd_status: "Completed",
  //           wd_amount: 4000,
  //         },
  //       ],
  //     },
  //   ],
  // },

  // {
  //   id: 2,
  //   start_date: "08-07-2025",
  //   end_date: "09-07-2025",
  //   site_id: "ERIC-HP-AIR-5G",
  //   circle: "Punjab",
  //   pm_name: "Akshay",
  //   project: "RJIO-HP-JIO-UBR",
  //   visit_no: 3,
  //   po_number: "540078682",
  //   status: "Completed",
  //   wd: 6000,
  //   work_types: [
  //     {
  //       start_date: "08-07-2025",
  //       assignee: "Vendor 2",
  //       type: "Build",
  //       activities: [
  //         {
  //           name: "Tower Installation",
  //           status: "Completed",
  //           wd_status: "Completed",
  //           wd_amount: 3000,
  //         },
  //         {
  //           name: "Cable Routing",
  //           status: "Completed",
  //           wd_status: "Completed",
  //           wd_amount: 3000,
  //         },
  //       ],
  //     },
  //   ],
  // },

  // {
  //   id: 3,
  //   start_date: "10-07-2025",
  //   end_date: "11-07-2025",
  //   site_id: "NOKIA-PB-JIO-4G",
  //   circle: "Punjab",
  //   pm_name: "Ashwani",
  //   project: "RJIO-PB-JIO-EXP",
  //   visit_no: 5,
  //   po_number: "540078683",
  //   status: "Pending",
  //   wd: 2000,
  //   work_types: [
  //     {
  //       start_date: "10-07-2025",
  //       assignee: "Vendor 3",
  //       type: "Electrical",
  //       activities: [
  //         {
  //           name: "Power Setup",
  //           status: "Completed",
  //           wd_status: "Submitted",
  //           wd_amount: 2000,
  //         },
  //         {
  //           name: "Battery Check",
  //           status: "Pending",
  //           wd_status: "Pending",
  //           wd_amount: 0,
  //         },
  //       ],
  //     },
  //   ],
  // },

  // {
  //   id: 4,
  //   start_date: "12-07-2025",
  //   end_date: "13-07-2025",
  //   site_id: "ERIC-HR-AIR-5G",
  //   circle: "Haryana",
  //   pm_name: "Karan",
  //   project: "RJIO-HR-5G-NEW",
  //   visit_no: 9,
  //   po_number: "540078684",
  //   status: "Completed",
  //   wd: 10000,
  //   work_types: [
  //     {
  //       start_date: "12-07-2025",
  //       assignee: "Akshay",
  //       type: "Optimization",
  //       activities: [
  //         {
  //           name: "Signal Testing",
  //           status: "Completed",
  //           wd_status: "Completed",
  //           wd_amount: 5000,
  //         },
  //         {
  //           name: "Network Calibration",
  //           status: "Completed",
  //           wd_status: "Completed",
  //           wd_amount: 5000,
  //         },
  //       ],
  //     },
  //   ],
  // },

  // {
  //   id: 5,
  //   start_date: "14-07-2025",
  //   end_date: "15-07-2025",
  //   site_id: "NOKIA-HP-JIO-4G",
  //   circle: "Himachal",
  //   pm_name: "Akhil",
  //   project: "RJIO-HP-EXP",
  //   visit_no: 12,
  //   po_number: "540078685",
  //   status: "Pending",
  //   wd: 3000,
  //   work_types: [
  //     {
  //       start_date: "14-07-2025",
  //       assignee: "Vendor 4",
  //       type: "Maintenance",
  //       activities: [
  //         {
  //           name: "Routine Inspection",
  //           status: "Completed",
  //           wd_status: "Submitted",
  //           wd_amount: 3000,
  //         },
  //         {
  //           name: "Component Replacement",
  //           status: "NA",
  //           wd_status: "NA",
  //           wd_amount: 0,
  //         },
  //       ],
  //     },
  //   ],
  // },
];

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
    filterOption: tempFilterOptions,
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
    filterOption: [
      { label: "Completed", value: "Completed" },
      { label: "Pending", value: "Pending" },
    ],
    cell: (row) => {
      return <StatusBadge status={row.status || "Pending"} />;
    },
  },
  {
    accessorKey: "wd",
    header: "W.D",
    sortable: true,
    filterable: true,
    filterOption: tempFilterOptions,
  },
  {
    accessorKey: "vendor",
    header: "Vendor",
    sortable: true,
    filterable: true,
    filterOption: tempFilterOptions,
  },
  {
    accessorKey: "claim",
    header: "Claim",
    sortable: true,
    filterable: true,
    filterOption: tempFilterOptions,
  },
  {
    accessorKey: "salary",
    header: "Salary",
    sortable: true,
    filterable: true,
    filterOption: tempFilterOptions,
  },
  {
    accessorKey: "transport",
    header: "Transport",
    sortable: true,
    filterable: true,
    filterOption: tempFilterOptions,
  },
  {
    accessorKey: "material",
    header: "Material",
    sortable: true,
    filterable: true,
    filterOption: tempFilterOptions,
  },
  {
    accessorKey: "misc",
    header: "Misc",
    sortable: true,
    filterable: true,
    filterOption: tempFilterOptions,
  },
  {
    accessorKey: "total_cost",
    header: "Total Cost",
    sortable: true,
    filterable: true,
    filterOption: tempFilterOptions,
  },
  {
    accessorKey: "delta",
    header: "Delta",
    sortable: true,
    filterable: true,
    filterOption: tempFilterOptions,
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
