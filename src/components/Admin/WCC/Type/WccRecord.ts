export interface WccRecord {
  id: number;
  date: string;
  site_id: string;
  sign_completion_date: string;
  work_done: number;
  wcc_submit_date?: string;
  wcc_receive_date?: string;
  status: "Ready for Submission" | "Submit" | "Accepted" | "Reject" | "Reject with Amendment"|"Invoiced";
  grn_no?: string;
  rec_amount?: number;
  remarks?: string;
  invoice_no?: string;
};