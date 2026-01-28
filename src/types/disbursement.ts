export interface Employee {
  id: number;
  employee_name: string;
  employee_email:string;
}

export interface Manager {
  id: number;
  name: string;
}

export interface Circle {
  id: number;
  name: string;
  code:string;
}

export interface PaymentHistoryItem {
  amount_disbursed: number;
  remarks: string;
  disbursed_by: number;
  disbursed_at: string;
  pending_amount: number;
}

export interface DisbursementApiRecord {
  id: number;
  claim_unique_id:string
  employee: Employee;
  reporting_manager: Manager;
  circle: Circle;
  total_amount: number;
  amount_disbursed: number;
  remarks: string;
  payment_history: PaymentHistoryItem[];
}

export interface DisbursementRecord {
  id: number;
  employee_name: string;
  reported_manager: string;
  circle: string;
  total_amount: number;
  paid_so_far: number; // Mapped from amount_disbursed
  remarks: string;
  payment_history: PaymentHistoryItem[];
  original: DisbursementApiRecord;
}

export interface DisbursementApiResponse {
  code: number;
  message: string;
  success: boolean;
  data: {
    page: number;
    page_size: number;
    total_records: number;
    records: DisbursementApiRecord[];
  };
}

export interface DisbursementParams {
  page?: number;
  page_size?: number;
  date?: string;
  date_filter?: string;
  from_date?: string;
  to_date?: string;
  is_export?:boolean;
}