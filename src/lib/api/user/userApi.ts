import httpClient from "../httpClient";
import {
  EmployeeManualRequest,
  EmployeeManualResponse,
  EmployeeResponse,
  EmployeeRoleUpdateResponse,
  ReportedToResponse,
  TeamResponse,
  UserResponse,
  UserResponseSingleEmployee,
} from "@/types/user";

export async function getUsers(
  page: number = 1,
  pageSize: number = 10,
  isActive: number = 1
): Promise<UserResponse> {
  const response = await httpClient.get<UserResponse>(
    `/employee/all?page=${page}&page_size=${pageSize}&is_active=${isActive}`
  );
  return response.data;
}

export async function deleteUser(employeeId: number): Promise<void> {
  await httpClient.delete(`/employee/${employeeId}`);
}

export async function updateUserRole(
  employeeId: number,
  roleId: number
): Promise<EmployeeRoleUpdateResponse> {
  const response = await httpClient.put<EmployeeRoleUpdateResponse>(
    `/employee/update-role/${employeeId}`,
    {
      role_id: roleId,
    }
  );
  return response.data; // expected to contain { success, data, message }
}

export async function getEmployeesByCircle(
  circleCode: string
): Promise<UserResponse> {
  const response = await httpClient.get<UserResponse>(
    `/circle/employee?code=${circleCode}`
  );
  return response.data;
}
export async function getEmployeeById(
  employeeId: number
): Promise<UserResponseSingleEmployee> {
  const response = await httpClient.get<UserResponseSingleEmployee>(
    `/employee/${employeeId}`
  );
  return response.data;
}
export async function getWorkRecords(
  employeeId: number,
  today: string
): Promise<any> {
  const response = await httpClient.get<any>(
    `/work/emp/records?employee_id=${employeeId}&work_date=${today}`
  );
  return response.data;
}

export async function bulkUploadUsers(
  file: File,
  roleId?: string
): Promise<any> {
  const formData = new FormData();
  formData.append("file", file);
  if (roleId) {
    formData.append("role_id", roleId);
  }
  // Remove Content-Type for FormData
  const response = await httpClient.post(`/employee/bulk`, formData, {
    headers: {},
  });
  return response.data;
}

export async function getTeam(): Promise<TeamResponse> {
  const response = await httpClient.get<TeamResponse>("/employee/my-team");
  return response.data;
}

export async function getReportedTo(): Promise<ReportedToResponse> {
  const response = await httpClient.get<ReportedToResponse>(
    "employee/management/emp" // replace with your actual endpoint
  );
  return response.data;
}

export async function postEmployeeManual(
  body: EmployeeManualRequest
): Promise<EmployeeManualResponse> {
  const response = await httpClient.post<EmployeeManualResponse>(
    "/employee/manual",
    body
  );
  return response.data;
}

export async function fetchEmployeeDetails(): Promise<EmployeeResponse> {
  const response = await httpClient.get<EmployeeResponse>("/employee/me");
  return response.data;
}

export async function updateEmployeeManual(
  employeeId: number,
  body: any
): Promise<EmployeeManualResponse> {
  const response = await httpClient.put<EmployeeManualResponse>(
    `/employee/${employeeId}`,
    body
  );
  return response.data;
}
