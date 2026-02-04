// =====================
// API RESPONSE
// =====================
export interface WorkSiteResponse {
  code: number;
  message: string;
  success: boolean;
  data: WorkSiteData;
}
export interface AttendanceLog {
  action: string | null;
  status: { code: number; label: string };
}

// =====================
// DATA WRAPPER
// =====================
export interface WorkSiteData {
  employee: Employee;
  work_sites: WorkSite[];
  approval_status_obj: Record<number, string>;
  attendance_logs: AttendanceLog;
}

// =====================
// EMPLOYEE
// =====================
export interface Employee {
  id: number;
  name: string;
  phone: string;
  designation: string;
  circle: Circle;
  reporting_manager: ReportingManager;
  attendance_id: number;

  signin_time: string | null;
  signout_time: string | null;

  date_of_joining: string;
  total_working_hours: string | null;
}

// =====================
// COMMON
// =====================
export interface Circle {
  id: number;
  name: string | null;
}

export interface ReportingManager {
  id: number;
  name: string | null;
}

export interface WorkSite {
  id: number;
  start_time: string | null;
  end_time: string | null;

  emp_marked_latitude: number | null;
  emp_marked_longitude: number | null;
  visit_number: number;

  site: Site;
  project: Project;
  circle: Circle;

  total_working_hours?: string | null;

  pm: Approval | null;
  ops: Approval | null;
}

export interface Approval {
  status: number | null;
  remarks: string | null;
}

export interface Site {
  id: number;
  site_id: string;
  name: string;
  latitude: number | null;
  longitude: number | null;
}

export interface Project {
  id: number;
  name: string;
}

//geo tracking
export interface GeoTracking {
  id: number;
  employee_id: number;
  latitude: number;
  longitude: number;
  date: string;
}

export interface GeoTrackingResponse {
  code: number;
  message: string;
  success: boolean;
  data: GeoTracking[];
}
export interface WorkSiteActivitiesResponse {
  code: number;
  message: string;
  success: boolean;
  data: WorkSiteActivitiesData;
}

export interface WorkSiteActivitiesData {
  work_site_id: number;
  project: Project;
  circle: Circle;
  work_type: WorkType[];
  approval_status: Record<number, string>;
}

export interface Project {
  id: number;
  name: string;
}

export interface Circle {
  id: number;
  name: string | null;
}

export interface WorkType {
  id: number;

  name: string;
  activities: WorkSiteActivityDetail[];
  status: { code: number; label: string }; // 0, 1, 2
  employee_remarks: string | null;
  work_started_at: string | null;
  work_ended_at: string | null;

  pm: ApprovalStatus;
  ops: ApprovalStatus;
  admin: ApprovalStatus;
}

export interface WorkSiteActivityDetail {
  id: number;
  name: string;
}

export interface ApprovalStatus {
  status: number; // 0, 1, 2
  remarks: string | null;
  approved_at: string | null;
}

export interface WorkProgressHistory {
  role: string;
  status: string;
  date: string;
}
// Change from single object to array
export interface WorkApproveItem {
  work_site_id: number;
  employee_id: number;
  status: number;
  remarks: string;
  type_id: number;
}

// The data sent to API should be an array
export type WorkApproveData = WorkApproveItem[]; // Array type!

// Response might still be single or array - check your API
export interface WorkApproveResponse {
  code: number;
  success: boolean;
  message: string;
  data: WorkApproveItem | WorkApproveItem[] | null; // Can be single or array
}
