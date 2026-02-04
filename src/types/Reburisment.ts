// types/ReimbursementRow.ts



// types/Reburisment.ts
export interface TravelLogData {
  expense_id: number;
  from: string;
  to: string;
  amount: number;
  receipts: string[];
  // Approval fields (nullable)

  pmApprovedAmount?: number | null;
  pmRemarks?: string | null;
  pmApprovedAt?: string | null;

  dhApprovedAmount?: number | null;
  dhRemarks?: string | null;
  dhApprovedAt?: string | null;
  financeApprovedAmount?: number | null;
  financeRemarks?: string | null;
  financeApprovedAt?: string | null;
  
}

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

  travelLogs?: TravelLogData[];
  totalTravelAmount?: number;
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

// --- Main Record Record ---

export interface ReimbursementRecord {
  id: number;
  date: string;
  employee: EmployeeObj;
  claim_purpose: string;
  claim_category: string;
  travelling_from: string | null;
  travelling_to: string | null;
  remarks: string;
  status: string;
  total_amount: number;
  expenses: ExpenseObj[];
  sites: SiteObj[];
  approval_logs: ApprovalLogObj[];
}

// --- API Response Wrapper ---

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

import { ClaimSiteResponse } from "@/types/reburisment_workDetail";
import { pm } from "@/utils/constants";


export function mapClaimsToRows(
  response?: ClaimSiteResponse
): ReimbursementRow[] {
  if (!response?.data) return [];

  let srNo = 1;
  const rows: ReimbursementRow[] = [];

  response.data.forEach((claim) => {
    claim.expenses.forEach((expense) => {

      // ✅ TRAVEL → ONE ROW ONLY
      if (
        expense.expense_type?.toLowerCase() === "travel" &&
        expense.travel_logs?.length
      ) {
        rows.push({
          srNo: srNo++,
          claimId: claim.claim_id,
          expenseId: expense.expense_id || 0,

          expenseType: "Travel",
          amount: expense.total_travel_amount || 0,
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

          // 👇 attach all travel logs for UI breakdown
          travelLogs: expense.travel_logs.map(log => ({
            expense_id: log.expense_id,
            from: log.travelling_from,
            to: log.travelling_to,
            amount: log.amount,
            receipts: log.receipts,
            pmApprovedAmount: log.pm_approved_amount,
            pmRemarks: log.pm_remarks,
            pmApprovedAt: log.pm_approved_at,
            dhApprovedAmount: log.ops_approved_amount,
            dhRemarks: log.ops_remarks,
            dhApprovedAt: log.ops_approved_at,
            financeApprovedAmount: log.finance_approved_amount,
            financeRemarks: log.finance_remarks,
            financeApprovedAt: log.finance_approved_at,

          })),

          totalTravelAmount: expense.total_travel_amount
        });

        return;
      }

      // ✅ NORMAL EXPENSES
      rows.push({
        srNo: srNo++,
        claimId: claim.claim_id,
        expenseId: expense.expense_id || 0,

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
      });
    });
  });

  return rows;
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