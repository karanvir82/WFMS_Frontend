import httpClient from "../httpClient";
import { EmployeeRoleUpdateResponse, UserResponse } from "@/types/user";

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
  const response = await httpClient.put<EmployeeRoleUpdateResponse>(`/employee/update-role/${employeeId}`, {
    role_id: roleId,
  });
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

export async function getWorkRecords(
  employeeId: number,
  today: string
): Promise<any> {
  const response = await httpClient.get<any>(
    `/work/emp/records?employee_id=${employeeId}&work_date=${today}`
  );
  return response.data;
}


export async function bulkUploadUsers(file: File, roleId?: string): Promise<any> {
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
