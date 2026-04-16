import {
  ClaimsSummaryResponse,
  ClaimSummaryParams,
} from "@/types/ReburismentSummary";
import httpClient from "../httpClient";

// API to get claims summary by employee ID
export async function getClaimsSummaryByEmployee(
  employeeId: number | string,

  params?: ClaimSummaryParams,
): Promise<ClaimsSummaryResponse> {
  const searchParams = new URLSearchParams();
  if (params?.page !== undefined) {
    searchParams.append("page", params.page.toString());
  }
  if (params?.page_size !== undefined) {
    searchParams.append("page_size", params.page_size.toString());
  }

  if (params?.date) {
    searchParams.append("date", params.date);
  }
  if (params?.date_filter) {
    searchParams.append("date_filter", params.date_filter);
  }
  if (params?.from_date) {
    searchParams.append("from_date", params.from_date);
  }
  if (params?.to_date) {
    searchParams.append("to_date", params.to_date);
  }
  if (params?.is_export) {
    searchParams.append("is_export", "true");
  }
  const query = searchParams.toString() ? `?${searchParams.toString()}` : "";
  const response = await httpClient.get<ClaimsSummaryResponse>(
    `/claim/summary/${employeeId}${query}`,
  );
  return response.data;
}
