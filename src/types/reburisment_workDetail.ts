// =====================
// API RESPONSE
// =====================
export interface ClaimSiteResponse {
  code: number;
  message: string;
  success: boolean;
  data: ClaimSite[];
}


// =====================
// CLAIM SITE DATA
// =====================
export interface ClaimSite {
  claim_id: number;
  expenses: Expense[];
}

// =====================
// EXPENSE DETAILS
// =====================
export interface Expense {
  expense_id: number;
  expense_type: string;
  amount: number;
  remarks: string | null;

  pm_approved_amount: number | null;
  pm_remarks: string | null;
  pm_approved_at: string | null;

  ops_approved_amount: number | null;
  ops_remarks: string | null;
  ops_approved_at: string | null;

  finance_approved_amount: number | null;
  finance_remarks: string | null;
  finance_approved_at: string | null;
}


// =====================
// APPROVE API REQUEST
// =====================
export interface ApproveClaimRequest {
  claim_id: number;
  expenses: ApproveExpense[];
}

export interface ApproveExpense {
  expense_id: number;
  amount: number;
  remarks?: string | null;
}
export interface ApproveClaimsPayload {
  claims: ApproveClaimRequest[];
}

export interface ApproveClaimResponse {
  code: number;
  message: string;
  success: boolean;
  data?: any;
}