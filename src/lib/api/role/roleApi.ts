import httpClient from "../httpClient";
import { RoleResponse } from "@/types/role";

export async function getRoles(
  page: number = 1,
  pageSize: number = 10,
  isActive: number = 1
): Promise<RoleResponse> {
  const response = await httpClient.get<RoleResponse>(
    `/roles/get-roles?page=${page}&page_size=${pageSize}&is_active=${isActive}`
  );
  return response.data;
}
