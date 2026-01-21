// Employee details
interface Employee {
  employee_id: number | string; // your IDs are large, so string is safer
  employee_name: string;
}

// Site details
interface Site {
  site_id: number | string;
  site_name: string;
  amount_site: number;
}

// Expense details
interface Expense {
  expense_id: number | string;
  expense_type: string;
  claimed_amount: number;
  amount_per_site: number;
}

// Individual claim
export interface Claim {
  claim_id: number | string;
  date: string; // ISO date string
  employee: Employee;
  sites: Site[];
  expenses: Expense[];
  travelling_from: string;
  travelling_to: string;
  total_amount: number;
  status: string;
}

// API response
export interface ClaimsSummaryResponse {
  code: number;
  message: string;
  data: Claim[];
  success: boolean;
}
