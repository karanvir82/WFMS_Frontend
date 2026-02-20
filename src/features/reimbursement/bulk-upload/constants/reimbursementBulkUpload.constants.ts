import type { BulkUploadStep } from "../types/reimbursementBulkUpload.types";

export const REIMBURSEMENT_LABEL_MAP: Record<string, string> = {
  claim_unique_id: "Claim Unique Id",
  employee_email: "Employee Email",
  circle_code: "Circle",
  amount_disbursed: "Amount Disbursed",
  remarks: "Remarks",
};

export const REIMBURSEMENT_BULK_UPLOAD_STEPS: BulkUploadStep[] = [
  { id: 1, label: "Configure" },
  { id: 2, label: "Map Views" },
  { id: 3, label: "Preview" },
];

export const REIMBURSEMENT_STEP_TITLES: Record<number, string> = {
  1: "Disbursement Upload",
  2: "Map Disbursement Fields",
  3: "Preview Disbursements",
};

export const REIMBURSEMENT_WIZARD_TITLE = "Disbursement Upload";
export const REIMBURSEMENT_REDIRECT_PATH =
  "/admin/reimbursement/disbursement";
export const REIMBURSEMENT_REDIRECT_ON_ERROR =
  "/admin/reimbursement/Upload?step=1";

export const REIMBURSEMENT_SAMPLE_FILES = {
  csv: "/samples/reimbursement_bulk_upload_sample.csv",
};

export const REIMBURSEMENT_MAX_FILE_SIZE = "5 MB";
export const REIMBURSEMENT_SUPPORTED_FORMATS = "CSV, XLS, or XLSX";
export const REIMBURSEMENT_UPLOAD_TITLE = "Disbursement Upload";
export const REIMBURSEMENT_SECTION_TITLE = "Reimbursement Details";
export const REIMBURSEMENT_FILE_LABEL = "Your Selected File";
export const REIMBURSEMENT_ENTITY_NAME = "Reimbursements";
