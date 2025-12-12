export interface WorkSiteResponse {
  code: number;
  message: string;
  success: boolean;
  data: WorkSiteData;
}

export interface WorkSiteData {
  employee: Employee;
  work_sites: WorkSite[]; // plural
}

export interface Employee {
  id: number;
  name: string;
  phone: string;
  designation: string;
  circle: Circle;
  reporting_manager: ReportingManager;
  date_of_joining: string;
  total_working_hours?: string;
}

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
  site: Site;
  project: Project;
  circle: Circle;
  total_working_hours?: string;
  pm?: {
    status: number | null;
    remarks: string | null;
  };
  ops?: {
    status: number | null;
    remarks: string | null;
  };
}

export interface Site {
  id: number;
  site_id: string;
  name: string;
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

// Type definitions for Work Site Activities API response

// Type definitions for Work Site Activities API response

// useAttendanceDetail.ts or wherever your interfaces are defined

export interface WorkSiteActivityDetail {
  id: number;
  name: string; // API returns 'name', not 'activity_name'
}

export interface PMStatus {
  remarks_by_pm: string;
  status: string;
  approved_by_pm: boolean;
}

export interface OpsStatus {
  remarks_by_oops: string;
  status: string;
  approved_by_oops: boolean;
}

// This represents one item in the "work_progress" array
export interface WorkProgressItem {
  id: number;
  status: string;
  type_id: number;
  type_name: string;
  activities: WorkSiteActivityDetail[];
  Pm: PMStatus;
  oops: OpsStatus;
  history: any[];
}

export interface WorkSiteData {
  project: { id: number; name: string };
  circle: { id: number; name: string };
  // CHANGE: matches API response key
  work_progress: WorkProgressItem[]; 
}

export interface WorkSiteActivitiesResponse {
  code: number;
  message: string;
  data: WorkSiteData;
  success: boolean;
}

export interface WorkSiteData {
  project: Project;
  circle: Circle;
  // work_progress: WorkProgress[]; // Deprecated, replaced by activities
  activities: WorkSiteActivity[];
  pm: {
    status: number | null;
    remarks: string | null;
  };
  ops: {
    status: number | null;
    remarks: string | null;
  };
}

export interface WorkProgress {
  id: number;
  status: string;
  type_id: number;
  type_name: string;
  activities: { id: number; name: string }[];
  pm: {
    remarks_by_pm: string;
    status: string;
    approved_by_pm: boolean;
  };
  oops: {
    remarks_by_oops: string;
    status: string;
    approved_by_oops: boolean;
  };
  history: {
    role: string;
    status: string;
    date: string;
  }[];
}

export interface WorkSiteActivity {
  id: number;
  status: "PENDING" | "IN_PROGRESS" | "COMPLETED" | string; // allows flexibility
  type_id: number;
  type_name: string;
  activity_id: number;
  activity_name: string;
}

// aprove
// models/WorkApproveResponse.ts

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
