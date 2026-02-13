import { WorkDoneItem } from "../Types/WorkDoneRecord";

export const mockWorkDoneData: WorkDoneItem[] = [

  {
    id: 1,
    start_date: "06-07-2025",
    end_date: "06-07-2025",
    site_id: "NOKIA-HR-JIO-RF",
    circle: "Haryana",
    pm_name: "Rakesh",
    project: "NOKIA-HR-JIO-RF",
    visit_no: 8,
    po_number: "540078681",
    status: "Pending",
    wd: 8000,
    work_types: [
      {
        start_date: "06-07-2025",
        assignee: "Akshay",
        type: "Site Survey",
        activities: [
          {
            name: "Line of Sight (LOS) survey",
            status: "Completed",
            wd_status: "Submitted",
            wd_amount: 4000,
          },
          {
            name: "RF (Radio Frequency) survey",
            status: "Completed",
            wd_status: "Completed",
            wd_amount: 4000,
          },
        ],
      },
       {
        start_date: "06-07-2025",
        assignee: "Aditya",
        type: "Site Survey",
        activities: [
          {
            name: "Line of Sight (LOS) survey",
            status: "Completed",
            wd_status: "Submitted",
            wd_amount: 4000,
          },
          {
            name: "RF (Radio Frequency) survey",
            status: "Completed",
            wd_status: "Completed",
            wd_amount: 4000,
          },
        ],
      },
    ],
  },

  {
    id: 2,
    start_date: "08-07-2025",
    end_date: "09-07-2025",
    site_id: "ERIC-HP-AIR-5G",
    circle: "Punjab",
    pm_name: "Akshay",
    project: "RJIO-HP-JIO-UBR",
    visit_no: 3,
    po_number: "540078682",
    status: "Completed",
    wd: 6000,
    work_types: [
      {
        start_date: "08-07-2025",
        assignee: "Vendor 2",
        type: "Build",
        activities: [
          {
            name: "Tower Installation",
            status: "Completed",
            wd_status: "Completed",
            wd_amount: 3000,
          },
          {
            name: "Cable Routing",
            status: "Completed",
            wd_status: "Completed",
            wd_amount: 3000,
          },
        ],
      },
    ],
  },

  {
    id: 3,
    start_date: "10-07-2025",
    end_date: "11-07-2025",
    site_id: "NOKIA-PB-JIO-4G",
    circle: "Punjab",
    pm_name: "Ashwani",
    project: "RJIO-PB-JIO-EXP",
    visit_no: 5,
    po_number: "540078683",
    status: "Pending",
    wd: 2000,
    work_types: [
      {
        start_date: "10-07-2025",
        assignee: "Vendor 3",
        type: "Electrical",
        activities: [
          {
            name: "Power Setup",
            status: "Completed",
            wd_status: "Submitted",
            wd_amount: 2000,
          },
          {
            name: "Battery Check",
            status: "Pending",
            wd_status: "Pending",
            wd_amount: 0,
          },
        ],
      },
    ],
  },

  {
    id: 4,
    start_date: "12-07-2025",
    end_date: "13-07-2025",
    site_id: "ERIC-HR-AIR-5G",
    circle: "Haryana",
    pm_name: "Karan",
    project: "RJIO-HR-5G-NEW",
    visit_no: 9,
    po_number: "540078684",
    status: "Completed",
    wd: 10000,
    work_types: [
      {
        start_date: "12-07-2025",
        assignee: "Akshay",
        type: "Optimization",
        activities: [
          {
            name: "Signal Testing",
            status: "Completed",
            wd_status: "Completed",
            wd_amount: 5000,
          },
          {
            name: "Network Calibration",
            status: "Completed",
            wd_status: "Completed",
            wd_amount: 5000,
          },
        ],
      },
    ],
  },

  {
    id: 5,
    start_date: "14-07-2025",
    end_date: "15-07-2025",
    site_id: "NOKIA-HP-JIO-4G",
    circle: "Himachal",
    pm_name: "Akhil",
    project: "RJIO-HP-EXP",
    visit_no: 12,
    po_number: "540078685",
    status: "Pending",
    wd: 3000,
    work_types: [
      {
        start_date: "14-07-2025",
        assignee: "Vendor 4",
        type: "Maintenance",
        activities: [
          {
            name: "Routine Inspection",
            status: "Completed",
            wd_status: "Submitted",
            wd_amount: 3000,
          },
          {
            name: "Component Replacement",
            status: "NA",
            wd_status: "NA",
            wd_amount: 0,
          },
        ],
      },
    ],
  },
];
