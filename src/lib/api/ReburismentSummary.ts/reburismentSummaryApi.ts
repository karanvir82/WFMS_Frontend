import { ClaimsSummaryResponse } from "@/types/ReburismentSummary";
import httpClient from "../httpClient";

// API to get claims summary by employee ID
export async function getClaimsSummaryByEmployee(
  employeeId: number | string
): Promise<ClaimsSummaryResponse> {
  const response = await httpClient.get<ClaimsSummaryResponse>(
    `/claim/summary/${employeeId}`
  );
  return response.data;
}
