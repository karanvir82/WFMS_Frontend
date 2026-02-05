// Employee details
export interface Employee {
  employee_id: number | string;
  employee_name: string;
}

export interface Site {
  site_id: number | string;
  site_name: string;
  amount_site: number;
}


export interface Expense {
  expense_id: number | string;
  expense_type: string;
  claimed_amount: number;
  amount_per_site: number;
}


export interface Claim {
  claim_id: number | string;
  date: string;
  employee: Employee;
  sites: Site[];
  expenses: Expense[];
  travelling_from: string;
  travelling_to: string;
  total_amount: number;
  status: string;
}


export interface ClaimsSummaryData {
  page: number;
  page_size: number;
  total_count: number;
  total_records: number;
  total_pages: number;
  records: Claim[];
}

export interface ClaimsSummaryResponse {
  code: number;
  message: string;
  data: ClaimsSummaryData;
  success: boolean;
}

export interface ClaimSummaryParams {
  page?: number;
  page_size?: number;
  date?: string;          
  date_filter?: string;   
  from_date?: string;     
  to_date?: string;       
  
}