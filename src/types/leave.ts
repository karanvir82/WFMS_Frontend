export interface ApplyLeavePayload {
  leave_type: string; // "Sick" | "Casual"
  from_date: string; // YYYY-MM-DD
  to_date: string;   // YYYY-MM-DD
  reason?: string;
  attachment?: File | Blob | null; // Handles both file upload and camera blob
}

export interface LeaveResponse {
  code: number;
  message: string;
  success: boolean;
  data?: any; // Adjust based on actual response if needed
}