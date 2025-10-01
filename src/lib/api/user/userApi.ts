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
