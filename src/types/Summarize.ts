export interface ReportingManager {
  id: number | null;
  name: string | null;
}

export interface AttendanceSummaryRecord {
  employee_name: string;
  employee_id: number;
  circle: string | null;
  reporting_manager: ReportingManager;
  total_working_days: number;
  days_present: number;
  days_absent: number;
}

export interface AttendanceSummaryData {
  total_count: number;
  total_records: number;
  page: number;
  page_size: number;
  total_pages: number;
  records: AttendanceSummaryRecord[];
}

export interface AttendanceSummaryResponse {
  code: number;
  message: string;
  data: AttendanceSummaryData;
  success: boolean;
}

////////////////////////////////////

export interface EmployeeAttendanceCount {
  employee_id: number | null;
  employee_name: string | null;
  attendance_count: number;
  total_working_days: number;
}

export interface EmployeeAttendanceResponse {
  code: number;
  message: string;
  data: EmployeeAttendanceCount[];
  success: boolean;
}

//////////////////////////////////

export interface Employee {
  id: number;
  name: string;
  code: string;
}

export interface CheckInOut {
  time: string; // ISO date string
  latitude: number;
  logitude: number; // Note: API has typo "logitude" instead of "longitude"
}

export interface AttendanceRecord {
  id: number;
  employee: Employee;
  checkin: CheckInOut;
  checkout: CheckInOut;
  action: string | null;
  status: { code: number; label: string }; // 0, 1, 2 (you might want to create an enum)
  work_hours: string; // Format "HH:MM"
  created_at: string; // ISO date string
  employee_remarks: string | null;
}

export interface AttendanceRecordsData {
  page: number;
  page_size: number;
  total_records: number;
  total_pages: number;
  records: AttendanceRecord[];
}

export interface AttendanceRecordsResponse {
  code: number;
  message: string;
  data: AttendanceRecordsData;
  success: boolean;
}
