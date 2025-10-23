export interface AttendanceResponse {
  success: boolean;
  code: number;
  data: {
    records: AttendanceDetail[];
  };
  message: string;
}

export interface AttendanceEmployee {
  id: number;
  name: string;
  code: string;
}

export interface AttendanceDetail {
  id: number;
  created_at: string;
  employee: AttendanceEmployee;
  checkin: { time: string };
  checkout: { time: string | null };
  work_hours: string;
  status: number;
  can_hr_mark_attendance: boolean;
}

export interface FormattedAttendance {
  id: number;
  date: string;
  employee_name: string;
  employee_id: number;
  clock_in: string;
  clock_out: string;
  working_hours: string;
  apply_waiver: string;
  status: "approved" | "rejected" | "pending";
  can_hr_mark_attendance: boolean;
}

export interface AttendanceStatusResponse {
  success: boolean;
  code: number;
  message: string;
  data: {
    checked_in: boolean;
    checked_out: boolean;
    checkin_time: string | null;
    checkout_time: string | null;
    attendance_id: number;
  };
}

export interface CheckInRequest {
  latitude: number;
  longitude: number;
}

export interface CheckInResponse {
  success: boolean;
  code: number;
  message: string;
  data?: {
    checkin_time?: string;
  };
}

// attendance.ts

export interface ApproveAttendanceResponse {
  success: boolean;
  code: number;
  message: string;
}
export interface ApprovalStatusResponse {
  success: boolean;
  code: number;
  message: string;
  data: ApprovalStatus[];
}

export interface ApprovalStatus {
  code: number;
  name: string;
}
