export interface WorkReportedTo {
  id: number;
  name: string;
}

export interface WorkSite {
  work_site_id: number;
  started_at: string;
  ended_at: string;
  status: string;
  remarks: string | null;
  total_working_hours: number;
  site_id: string;
  site_name: string;
  project_name: string;
  type: string;
  activity: string;
}

export interface WorkRecordsData {
  employee_id: number;
  employee_name: string;
  phone: string;
  circle: string;
  designation: string;
  reported_to: WorkReportedTo;
  site: WorkSite[];
}

export interface WorkRecordsResponse {
  code: number;
  message: string;
  data: WorkRecordsData;
  success: boolean;
}
export interface User {
  id: number;
  name: string;
  email: string;
  image: string;
  circle: string;
  designation: string;
  is_active: number;
  roles: string;
  branches: {
    name: string;
    isDefault: boolean;
    address: string;
  }[];
  employee_code: string;
  phone: string;
  short_name: string;
  date_of_birth: string;
  gender: string;
  // Add official_location for latitude and longitude
  official_location?: {
    latitude: string;
    longitude: string;
  };
  employeeAddresses: {
    type: string;
    res_no: string;
    res_name: string;
    road_street: string;
    locality_area: string;
    city: string;
    state: string;
    pincode: string;
  }[];
  employeeJobDetail: {
    designation: string;
    circle: string;
    branch: string;
    department: string;
    division: string;
    date_of_joining: string;
    date_of_leaving: string;
    // Add reported_to field
    reported_to?: string | number;
  };
}
export interface UserResponse {
  code: number;
  message: string;
  data: {
    employees: any[];
    total_records: number;
    total_pages?: number;
    current_page?: number;
    total_count?: number;
  };
  success: boolean;
}

// First, update your User interface to match the API response structure
export interface Employee {
  // Core fields from API response
  core: {
    employee_id: number;
    employee_code: string;
    email: string;
    first_name: string;
    middle_name: string | null;
    last_name: string;
    short_name: string;
    phone: string;
    dob: string;
    gender: string;
    is_active: number;
    created_at: string;
    role: {
      role_id: number;
      role_name: string;
    };
  };

  emp_details: {
    fathers_name: string | null;
    mothers_name: string | null;
    marital_status: string | null;
    spouse_name: string | null;
    alternate_phone: string | null;
    pan_no: string | null;
    adhar_no: string | null;
  };

  addresses: Array<{
    type: string;
    res_no: string;
    res_name: string;
    road_street: string;
    locality_area: string;
    city: string;
    state: string;
    pincode: string;
  }>;

  job_details: {
    designation: string;
    circle: string;
    branch: string;
    department: string;
    division: string;
    date_of_joining: string;
    date_of_leaving: string;
    reporting_manager?: string; // If this exists in some responses
  };

  official_location: {
    latitude: number;
    longitude: number;
  };

  reported_to: {
    id: number;
    name: string;
    code: string;
    email: string;
  };
}

export interface UserResponseSingleEmployee {
  code: number;
  message: string;
  data: Employee;
  success: boolean;
}

//-----------------------------------------------------------------------------
// New interfaces for role update functionality
//------------------------------------------------------------------------------

export interface EmployeeRole {
  id: number;
  name: string;
}

export interface EmployeeRoleUpdateData {
  employee_id: number;
  employee_name: string;
  role: EmployeeRole;
  created_at: string;
}

export interface EmployeeRoleUpdateResponse {
  code: number;
  message: string;
  data: EmployeeRoleUpdateData;
  success: boolean;
}

// models/TeamResponse.ts

export interface TeamMember {
  id: number;
  code: string;
  name: string;
  email: string;
}

export interface TeamResponse {
  code: number;
  message: string;
  data: TeamMember[];
  success: boolean;
}

// reported to in input employee file
// Single reported-to employee record
export interface ReportedToEmployee {
  id: number;
  code: string;
  name: string;
  email: string;
  role: string;
}

// Full API response structure
export interface ReportedToResponse {
  code: number;
  message: string;
  data: ReportedToEmployee[];
  success: boolean;
}

// models/EmployeeCreateResponse.ts

export interface OfficialLocation {
  latitude: number;
  longitude: number;
}

export interface EmployeeManualRequest {
  role_id: number;
  core: {
    email: string;
    employee_code: string;
    first_name: string;
    middle_name?: string;
    last_name: string;
    short_name: string;
    phone: string;
    date_of_birth: string;
    gender: string;
  };
  job_details: {
    circle: string;
    designation: string;
    department: string;
    branch: string;
    division: string;
    date_of_joining: string;
    date_of_leaving?: string;

    reporting_manager: number;
  };
  emp_details: {
    fathers_name: string;
    mothers_name: string;
    marital_status: string;
    spouse_name?: string;
    alternate_phone?: string;
    pan_no: string;
    adhar_no: string;
  };
  official_location: OfficialLocation;
  addresses:
    | {
        type: string;
        res_no: string;
        res_name: string;
        road_street: string;
        locality_area: string;
        city: string;
        state: string;
        pincode: number;
      }[]
    | null;
}

export interface EmployeeManualResponse {
  code: number;
  message: string;
  success: boolean;
  data: {
    employee_id: number;
    email: string;
    employee_code: string;
    first_name: string;
    last_name: string;
    short_name: string;
    role_id: number | null;
    role_name: string | null;
    official_location: OfficialLocation;
  } | null;
}

// employee me login
export interface AccessLevel {
  access_id: number;
  access: string;
}

export interface Permission {
  feature_id: number;
  feature_name: string;
  access_levels: AccessLevel[];
}

export interface TeamMember {
  id: number;
  name: string;
}

export interface EmployeeData {
  employee_id: number;
  employee_code: string;
  name: string;
  short_name: string;
  dob: string | null;
  gender: string | null;
  email: string;
  role: string;
  permissions: Permission[];
  team: TeamMember[];
  circle: string | null;
  designation: string | null;
  reporting_manager: string | null;
  date_of_joining: string | null;
  official_location: string | null;
}

export interface EmployeeResponse {
  code: number;
  message: string;
  data: EmployeeData;
  success: boolean;
}
