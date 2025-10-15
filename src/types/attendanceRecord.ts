export interface AttendanceEmployee {
  id: number;
  name: string;
  code: string;
}

export interface AttendanceCheck {
  time: string;
  latitude: number;
  logitude: number;
}

export interface AttendanceRecord {
  id: number;
  employee: AttendanceEmployee;
  checkin: AttendanceCheck;
  checkout: AttendanceCheck;
  status: number;
  work_hours: string;
  created_at: string;
  can_hr_mark_attendance: boolean;
}

export interface AttendanceApiResponse {
  code: number;
  message: string;
  data: {
    page: number;
    page_size: number;
    total_count: number;
    total_records: number;
    total_pages: number;
    records: AttendanceRecord[];
  };
  success: boolean;
}
