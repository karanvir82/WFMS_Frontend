// types.ts
export interface ReimbursementRow {
  srNo: number;
  expenseType: string|null;
  amount: number|null;
  remarks: string|null;
  pmApprovedAmount: number|null;
  pmRemarks: string|null;
  dhApprovedAmount: number|null;
  dhRemarks: string|null;
}
