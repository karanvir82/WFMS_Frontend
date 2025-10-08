export interface AttendanceCheck {
  time: string;
  latitude: number;
  logitude: number;
}

export interface AttendanceDetail {
  id: number;
  employee_id: number;
  employee_name?: string;
  checkin: AttendanceCheck;
  checkout: AttendanceCheck;
  status: number;
  work_hours: string;
  created_at: string;
  can_hr_mark_attendance: boolean;
}

export interface AttendanceData {
  page: number;
  page_size: number;
  total_count: number;
  total_records: number;
  total_pages: number;
  records: AttendanceDetail[];
}

export interface AttendanceResponse {
  code: number;
  message: string;
  success: boolean;
  data: AttendanceData;
}

export interface AttendanceRecord {
  id: number;
  date: string;
  employee_name: string;
  employee_id: number;
  clock_in: string;
  clock_out: string;
  working_hours: string;
  apply_waiver: string;
  status: string;
}
