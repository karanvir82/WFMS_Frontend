import { BulkUploadResponse } from "@/types/userBulkUpload";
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

export async function getUsers(params?: {
  page?: number;
  limit?: number;
  isActive?: number;
  is_all?: boolean;
  search?:string;
  is_export?: boolean;
  from_date?: string;
  to_date?: string;
}): Promise<UserResponse> {
  const { page, limit, isActive, is_all, search } = params || {};

  const queryParams = new URLSearchParams();

  if (page !== undefined) {
    queryParams.append("page", page.toString());
  }

  if (search !== undefined) {
    queryParams.append("search", search);
  }

  if (limit !== undefined) {
    queryParams.append("page_size", limit.toString());
  }

  // ✅ PASS BOTH (no conditions)
  if (isActive !== undefined) {
    queryParams.append("is_active", isActive.toString());
  }

  if (is_all !== undefined) {
    queryParams.append("is_all", is_all ? "1" : "0");
  }
  if (params?.is_export) {
    queryParams.append("is_export", "true");
  }
    if (params?.from_date) {
    queryParams.append("from_date", params.from_date);
  }
  if (params?.to_date) {
    queryParams.append("to_date", params.to_date);
  }


  const queryString = queryParams.toString();
  const url = `/employee/all${queryString ? `?${queryString}` : ""}`;

  const response = await httpClient.get<UserResponse>(url);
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

export async function getReportedTo(search?: string): Promise<ReportedToResponse> {
  const queryParams = new URLSearchParams();
  if (search) {
    queryParams.append("search", search);
  }
  const queryString = queryParams.toString();
  const url = `employee/management/emp${queryString ? `?${queryString}` : ""}`;
  const response = await httpClient.get<ReportedToResponse>(url);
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

export const uploadUsersFile = async (
  file: File
): Promise<BulkUploadResponse> => {
  const formData = new FormData();
  formData.append("file", file);

  const response = await httpClient.post<BulkUploadResponse>(
    "/employee/bulk/upload",
    formData,
    { headers: { "Content-Type": "multipart/form-data" } }
  );

  return response.data;
};
