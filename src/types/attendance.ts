export interface AttendanceResponse {
  success: boolean;
  code: number;
  message: string;
  data: {
    page: number;
    page_size: number;
    total_count: number;
    total_records: number;
    total_pages: number;
    records: AttendanceDetail[];
  };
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

  checkin: {
    time: string;
    latitude: number;
    logitude: number;
  };

  checkout: {
    time: string | null;
    latitude: number;
    logitude: number;
  };

  work_hours: string;
  status: { code: number; label: string };
  can_hr_mark_attendance: boolean;

  action?: string;
  approval_status?: number;
  employee_remarks: string | null;

  logs?: {
    ADMIN?: {
      is_approved: boolean;
      status: number;
      remarks: string | null;
    };
    OPS?: {
      is_approved: boolean;
      status: number;
      remarks: string | null;
    };
    PM?: {
      is_approved: boolean;
      status: number;
      remarks: string | null;
    };
    HR?: {
      is_approved: boolean;
      status: number;
      remarks: string | null;
    };
  };
}

// Update your interfaces in useAttendanceInfo.ts

export interface FormattedAttendance {
  id: number;
  date: string;
  employee_name: string;
  employee_id: number;
  clock_in: string;
  clock_out: string | null;
  working_hours: string;
  apply_waiver: string;
  status: { code: number; label: string };
  can_hr_mark_attendance: boolean;
  action?: string;
  approval_status: number;
  employee_remarks?: string | null;
  logs?: {
    PM?: {
      is_approved: boolean;
      status: number;
      remarks: string | null;
    };
    OPS?: {
      is_approved: boolean;
      status: number;
      remarks: string | null;
    };
    HR?: {
      is_approved: boolean;
      status: number;
      remarks: string | null;
    };
    ADMIN?: {
      is_approved: boolean;
      status: number;
      remarks: string | null;
    };
  };
}

export interface PaginatedAttendanceResponse {
  records: FormattedAttendance[];
  totalCount: number;
  currentPage: number;
  totalPages: number;
  pageSize: number;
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
