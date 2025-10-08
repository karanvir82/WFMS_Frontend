// First, update your User interface to match the API response structure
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
  employeeAddresses: {
    address_type: string;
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
  };
}

export interface UserResponse {
  code: number;
  message: string;
  data: {
    employees: any[];
    total_records: number;
    total_pages?: number;
  };
  success: boolean;
}

//Test
