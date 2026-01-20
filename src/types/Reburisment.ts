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
export interface Expense {
  expense_id: number;
  expense_type: string;
  claimed_amount: number;
  amount_per_site: number;
  receipt_photo: any[];
}

export interface ClaimSite {
  site_id: number;
  site_name: string;
  amount_site: number;
  expenses: Expense[];
}

export interface ApprovalLog {
  status: string;
  remarks: string;
}

export interface ClaimRecord {
  id: number;
  date: string; // YYYY-MM-DD
  employee: {
    employee_id: number;
    employee_name: string;
  };
  claim_purpose: string;
  claim_category: string;
  travelling_from: string | null;
  travelling_to: string | null;
  remarks: string;
  status: string;
  total_amount: number;
  sites: ClaimSite[];
  approval_logs: ApprovalLog[];
}

export interface ClaimApiResponse {
  code: number;
  message: string;
  success: boolean;
  data: {
    page: number;
    page_size: number;
    total_count: number;
    total_records: number;
    total_pages: number;
    records: ClaimRecord[];
  };
}

export interface ClaimParams {
  // Pagination
  page?: number;
  page_size?: number;

  // Date Filters
  date?: string;          // ISO format (YYYY-MM-DD)
  date_filter?: string;   // e.g., 'this_month', 'last_7_days'
  from_date?: string;     // ISO format
  to_date?: string;       // ISO format
  employee_id?: number | string | null; 
  site_id?: number | string | null;
  claim_purpose?: string;
  claim_category?: string;
  expense_type?: string;
  status?: string;
  from_city_name?: string;
  to_city_name?: string;
}