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

export interface WorkSiteActivitiesResponse {
  code: number;
  message: string;
  data: WorkSiteData;
  success: boolean;
}

export interface WorkSiteData {
  project: Project;
  circle: Circle;
  activities: WorkSiteActivity[];
  approved_by_pm: boolean;
  approved_by_ops: boolean;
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
