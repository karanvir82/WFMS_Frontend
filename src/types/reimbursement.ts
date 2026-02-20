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
  original?: any; // To store full API object for modals
}

export type SortField = keyof ReimbursementRecord;
