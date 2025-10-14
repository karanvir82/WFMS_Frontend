import { ApiResponse } from "@/types/assign";
import httpClient from "../httpClient";

export async function getAssign(): Promise<ApiResponse> {
  const response = await httpClient.get<ApiResponse>("/work/all");
  return response.data;
}
