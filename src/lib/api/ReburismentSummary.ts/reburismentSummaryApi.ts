import { ClaimsSummaryResponse } from "@/types/ReburismentSummary";
import httpClient from "../httpClient";

// API to get claims summary by employee ID
export async function getClaimsSummaryByEmployee(
  employeeId: number | string,
  page?: number,
  pageSize?: number
): Promise<ClaimsSummaryResponse> {
  const searchParams = new URLSearchParams();
  if (page !== undefined) {
    searchParams.append("page", page.toString());
  }
  if (pageSize !== undefined) {
    searchParams.append("page_size", pageSize.toString());
  }
   const query = searchParams.toString() ? `?${searchParams.toString()}` : "";
  const response = await httpClient.get<ClaimsSummaryResponse>(
    `/claim/summary/${employeeId}${query}`
  );
  return response.data;
}
