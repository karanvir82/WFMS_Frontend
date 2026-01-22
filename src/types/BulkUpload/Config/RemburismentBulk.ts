import { BulkUploadConfig } from "../BulkUpload";


export const REIMBURSEMENT_UPLOAD_CONFIG: BulkUploadConfig = {
  title: "Reimbursement Upload",
  entityName: "Reimbursements",

  acceptedFormats: [".csv", ".xls", ".xlsx"],
  maxFileSizeMB: 25,

  mapView: {
    sectionTitle: "Reimbursement Details",
    fields: [
      { key: "Employee_Name", label: "Employee Name", required: true },
      { key: "Reported_Manager", label: "Reported Manager", required: true },
      { key: "Circle", label: "Circle", required: true },
      { key: "Total_Amount", label: "Total Amount", required: true },
      { key: "Disbursal", label: "Disbursal", required: true },
      { key: "Remarks", label: "Remarks", required: false },
    ],
  },

  previewMessages: {
    ready: (ready, total) =>
      `${ready} of ${total} reimbursements are ready to be imported.`,
  },
};
