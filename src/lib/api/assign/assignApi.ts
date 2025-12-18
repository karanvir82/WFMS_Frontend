// lib/api/assign/assignApi.ts
import { ApiResponse } from "@/types/assign";
import httpClient from "../httpClient";

export async function getAssign(params?: {
  page?: number;
  page_size?: number;
  fetchAll?: boolean;
  from_date?: string | null;
  to_date?: string | null;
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
  if (params?.from_date) {
    searchParams.append("from_date", params.from_date);
  }
  
  if (params?.to_date) {
    searchParams.append("to_date", params.to_date);
  }

  const query = searchParams.toString();
  const url = query ? `/work/all?${query}` : "/work/all";

  const response = await httpClient.get<ApiResponse>(url);
  return response.data;
}
