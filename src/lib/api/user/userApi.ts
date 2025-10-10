import httpClient from "../httpClient";
import { UserResponse } from "@/types/user";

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
): Promise<any> {
  const response = await httpClient.put(`/employee/update-role/${employeeId}`, {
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
