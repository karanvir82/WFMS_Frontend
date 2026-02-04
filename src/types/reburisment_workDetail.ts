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
// types/Reburisment.ts
export interface TravelLog {
   expense_id: number;
  travelling_from: string;
  travelling_to: string;
  amount: number;
  
  receipts: string[];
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

export interface Expense {
  expense_id?: number;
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
  travel_logs?: TravelLog[]; // Add travel logs for travel type
  total_travel_amount?: number; // Add for travel type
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
  amount?: number|null;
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