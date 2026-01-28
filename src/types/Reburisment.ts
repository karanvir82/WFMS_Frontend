// types/ReimbursementRow.ts
import { ClaimSiteResponse } from "@/types/reburisment_workDetail";
export interface ReimbursementRow {
  srNo: number;
  claimId: number;
  expenseId: number;

  expenseType: string;
  amount: number;
  remarks: string | null;

  pmApprovedAmount: number | null;
  pmRemarks: string | null;
  pmApprovedAt: string | null;

  dhApprovedAmount: number | null;
  dhRemarks: string | null;
  dhApprovedAt: string | null;

  financeApprovedAmount: number | null;
  financeRemarks: string | null;
  financeApprovedAt: string | null;
}

export interface ClaimParams {
  page?: number;
  page_size?: number;
  date?: string;          
  date_filter?: string;   
  from_date?: string;     
  to_date?: string;       
  employee_id?: number | string | null; 
  site_id?: number | string | null;
  claim_purpose?: string;
  claim_category?: string;
  expense_type?: string;
  status?: string;
  from_city_name?: string;
  to_city_name?: string;
}

// --- Nested Objects from API ---

export interface EmployeeObj {
  employee_id: number;
  employee_name: string;
}

export interface SiteObj {
  site_id: number;
  site_name: string;
  amount_site: number;
}

export interface ExpenseObj {
  expense_id: number;
  expense_type: string;
  claimed_amount: number;
  amount_per_site: number;
  receipt_photo: string[]; // Array of strings/urls
  final_approved_amount?: number; // Optional field for final approved amount
}

export interface ApprovalLogObj {
  status: string;
  remarks: string;
}


export interface ClaimApiResponse {
  success: boolean;
  message: string;
  data: {
    page: number;
    page_size: number;
    total_count: number;
    total_records: number;
    total_pages: number;
    records: ReimbursementRecord[];
  };
}


export function mapClaimsToRows(
  response?: ClaimSiteResponse
): ReimbursementRow[] {
  if (!response?.data) return [];

  let srNo = 1;

  return response.data.flatMap((claim) =>
    claim.expenses.map((expense) => ({
      srNo: srNo++,
      claimId: claim.claim_id,
      expenseId: expense.expense_id,

      expenseType: expense.expense_type,
      amount: expense.amount,
      remarks: expense.remarks,

      pmApprovedAmount: expense.pm_approved_amount,
      pmRemarks: expense.pm_remarks,
      pmApprovedAt: expense.pm_approved_at,

      dhApprovedAmount: expense.ops_approved_amount,
      dhRemarks: expense.ops_remarks,
      dhApprovedAt: expense.ops_approved_at,

      financeApprovedAmount: expense.finance_approved_amount,
      financeRemarks: expense.finance_remarks,
      financeApprovedAt: expense.finance_approved_at,
    }))
  );
}

export interface ApproveExpenseItem {
  expense_id: number;
  amount: number;
  remarks: string;
}

export interface ApproveClaimPayload {
  claim_id: number;
  expenses: ApproveExpenseItem[];
}

export interface SubExpense {
  expense_id: number;
  site_no: string;
  type: string;
  amount: number;
  amount_per_site: number;
  approved_amount: number | undefined;
}

export interface ReimbursementRecord {
  id: number;
  date: string;
  employee_name: string;
  site_id: string;
  from: string;
  to: string;
  amount: number;
  approved_amount: number;
  status: string;
  sub_expenses?: SubExpense[];
  original?: any; 
}