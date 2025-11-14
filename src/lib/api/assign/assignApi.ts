// lib/api/assign/assignApi.ts
import { ApiResponse } from "@/types/assign";
import httpClient from "../httpClient";

export async function getAssign(params?: {
  page?: number;
  page_size?: number;
  fetchAll?: boolean;
}): Promise<ApiResponse> {
  const searchParams = new URLSearchParams();

  // Add pagination parameters if not fetching all
  if (!params?.fetchAll) {
    if (params?.page !== undefined) {
      searchParams.append("page", params.page.toString());
    }
    if (params?.page_size !== undefined) {
      searchParams.append("page_size", params.page_size.toString());
    }
  }

  const query = searchParams.toString();
  const url = query ? `/work/all?${query}` : "/work/all";

  const response = await httpClient.get<ApiResponse>(url);
  return response.data;
}
