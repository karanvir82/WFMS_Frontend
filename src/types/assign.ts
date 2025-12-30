// Types
export interface OpenTask {
  id: string;
  employee: string;
  startDate: string;
  project: string;
  siteId: string;
  type: string;
  status: "WIP" | "COMPLETED" | "OPEN" | "ACCEPTED" | "ACCESS ISSUE"; // Added more statuses from your API
}

export interface Status {
  code: number;
  label: string;
}

export interface Employee {
  id: number | null;
  name: string;
  check_in: string | null;
  check_out: string | null;
}

export interface PO {
  id: number;
  po_number: string;
}

export interface Project {
  id: number;
  client: number;
  name: string;
}

export interface Site {
  id: number;
  site_id: string;
  name: string;
}

export interface TypeItem {
  id: number;
  name: string;
  status: Status;
}

export interface Circle {
  id: number;
  name: string;
}

export interface AssignedBy {
  id: number;
  name: string;
}

export interface WorkAssignmentRecord {
  id: number;
  employee: Employee;
  po: PO;
  project: Project;
  site: Site;
  type: TypeItem[];
  circle: Circle;
  status: Status;
  assigned_by: AssignedBy;
  visit_no: number;
  created_at: string;
  updated_at: string;
}
export interface WorkAssignmentData {
  page: number;
  page_size: number;
  total_count: number;
  total_records: number;
  total_pages: number;

  total_tasks: number;
  pending: number;
  in_progress: number;
  completed: number;

  columns: string[];
  total_columns: number;
  default_columns: string[];

  records: WorkAssignmentRecord[];

  status_map: Record<string, string>;
}
export interface ApiResponse {
  code: number;
  message: string;
  data: WorkAssignmentData;
  success: boolean;
}

export interface PaginatedTasksResponse {
  records: OpenTask[];
  totalCount: number;
  currentPage: number;
  totalPages: number;
  pageSize: number;
}

export interface Employee {
  employee_id: number;
  employee_code: string;
  first_name: string;
  last_name: string | null;
  name: string;
  short_name: string;
  email: string;
  role: string;
  job_details?: {
    designation: string;
    circle: string;
    branch: string;
    department: string;
  };
}

export interface EmployeeResponse {
  data: {
    employees: Employee[];
    total_count: number;
    total_pages: number;
  };
  success: boolean;
}

// Add for Reassign API
export interface ReassignParams {
  new_employee_id: number;
  work_site_id: number;
  type_id: number;
}
