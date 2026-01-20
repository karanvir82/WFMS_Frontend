// types/ReimbursementRow.ts
export interface ReimbursementRow {
  srNo: number;
  claimId: number;
  expenseId: number;

  expenseType: string;
  amount: number;
  remarks: string | null;

  pmApprovedAmount: number | null;
  pmRemarks: string | null;

  dhApprovedAmount: number | null;
  dhRemarks: string | null;
}
import { ClaimSiteResponse } from "@/types/reburisment_workDetail";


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

      dhApprovedAmount: expense.ops_approved_amount,
      dhRemarks: expense.ops_remarks,
    }))
  );
}
