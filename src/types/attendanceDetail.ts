// Root API response
export interface WorkSiteResponse {
  code: number;
  message: string;
  success: boolean;
  data: WorkSiteData;
}

// Main Data object
export interface WorkSiteData {
  employee: Employee;
  work_site: WorkSite[];
}

// Employee details
export interface Employee {
  id: number;
  name: string;
  phone: string;
  designation: string;
  circle: Circle;
  reporting_manager: ReportingManager;
  date_of_joining: string; // ISO date string
}

// Circle details (reused)
export interface Circle {
  id: number;
  name: string;
}

// Reporting Manager
export interface ReportingManager {
  id: number;
  name: string;
}

// Work site entry
export interface WorkSite {
  id: number;
  started_at: string | null;
  completed_at: string | null;
  site: Site;
  project: Project;
  circle: Circle;
}

// Site info
export interface Site {
  id: number;
  site_id: string;
  name: string;
}

// Project info
export interface Project {
  id: number;
  name: string;
}
