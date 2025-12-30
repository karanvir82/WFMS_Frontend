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

export interface ApiResponse {
  code: number;
  message: string;
  data: {
    data: any;
    in_progress: number;
    completed: number;
    pending: number;
    total_tasks: number;
    page: number;
    page_size: number;
    total_count: number;
    total_records: number;
    total_pages: number;
    records: {
      id: number;
      employee: {
        id: number | null; // Can be null based on your response
        name: string;
      };
      project: {
        id: number;
        client: number;
        name: string;
      };
      site: {
        id: number;
        site_id: string;
        name: string;
      };
      type: {
        id: number;
        name: string;
        activity: {
          id: number;
          name: string;
        }[];
      }[]; // This is an array in your response
      circle: {
        id: number;
        name: string;
      };
      status: "WIP" | "OPEN" | "ACCEPTED" | "ACCESS ISSUE"; // Your API has these statuses
      assigned_by: {
        id: number;
        name: string;
      };
      progress:
        | {
            // This is the correct field name from your API
            id: number;
            started_at: string | null;
            ended_at: string | null;
            start_latitude: number | null;
            start_longitude: number | null;
            ended_latitude: number | null;
            ended_longitude: number | null;
            status: string;
            remarks: string | null;
            photo_path: string | null;
          }[]
        | null; // Can be null or array
      created_at: string;
      updated_at: string;
    }[];
  };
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