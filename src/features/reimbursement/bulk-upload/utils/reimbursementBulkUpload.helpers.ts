import {
  REIMBURSEMENT_BULK_UPLOAD_STEPS,
  REIMBURSEMENT_REDIRECT_PATH,
  REIMBURSEMENT_STEP_TITLES,
  REIMBURSEMENT_WIZARD_TITLE,
} from "../constants/reimbursementBulkUpload.constants";
import type { ReimbursementBulkUploadConfig } from "../types/reimbursementBulkUpload.types";

export const getReimbursementBulkUploadConfig = (): ReimbursementBulkUploadConfig => {
  return {
    steps: REIMBURSEMENT_BULK_UPLOAD_STEPS,
    stepTitles: REIMBURSEMENT_STEP_TITLES,
    wizardTitle: REIMBURSEMENT_WIZARD_TITLE,
    redirectPath: REIMBURSEMENT_REDIRECT_PATH,
  };
};
