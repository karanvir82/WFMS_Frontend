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