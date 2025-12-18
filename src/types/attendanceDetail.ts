// =====================
// API RESPONSE
// =====================
export interface WorkSiteResponse {
  code: number;
  message: string;
  success: boolean;
  data: WorkSiteData;
}

// =====================
// DATA WRAPPER
// =====================
export interface WorkSiteData {
  employee: Employee;
  work_sites: WorkSite[];
  approval_status: Record<number, string>;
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

// =====================
// DATA OBJECT
// =====================
export interface WorkSiteActivitiesData {
  project: Project;
  circle: Circle;
  work_progress: WorkProgressItem[];
  approval_status: Record<number, string>;
}

// =====================
// COMMON ENTITIES
// =====================
export interface Project {
  id: number;
  name: string;
}

export interface Circle {
  id: number;
  name: string | null;
}

// =====================
// WORK PROGRESS ITEM (CORRECTED)
// =====================
export interface WorkProgressItem {
  type: WorkType; // Changed from individual properties to nested "type" object
}

export interface WorkType {
  id: number;
  name: string;
  activities: WorkSiteActivityDetail[];
  status: number; // Changed from string to number (0, 1, 2)
  pm: ApprovalStatus; // Changed from PMStatus to ApprovalStatus
  ops: ApprovalStatus; // Changed from OpsStatus to ApprovalStatus
  admin: ApprovalStatus;
}

// =====================
// ACTIVITY
// =====================
export interface WorkSiteActivityDetail {
  id: number;
  name: string;
}

// =====================
// APPROVAL STATUS (CORRECTED - matches API structure)
// =====================
export interface ApprovalStatus {
  status: number; // 0, 1, 2
  remarks: string | null;
  // Note: API doesn't have "is_approved" or "approved_by_x" fields
  // If you need derived fields, you can add them as optional
  is_approved?: boolean; // Derived from status === 1
  approved_by?: string; // "pm", "ops", "admin"
}

// =====================
// HISTORY (API doesn't seem to have this field in the response)
// =====================
export interface WorkProgressHistory {
  role: string;
  status: string;
  date: string;
}

export interface WorkApproveData {
  work_site_id: number;
  employee_id: number;
  status: number;
  remarks: string;
}

export interface WorkApproveResponse {
  code: number;
  success: boolean;
  message: string;
  data: WorkApproveData | null;
}
