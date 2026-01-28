import httpClient from "../httpClient";
import { ClaimApiResponse, ClaimParams, ApproveClaimPayload } from "@/types/Reburisment";
import { CreateClaimData, CreateClaimResponse } from "@/types/ReburismentForm";

export async function getClaims(params?: ClaimParams): Promise<ClaimApiResponse> {
  const searchParams = new URLSearchParams();

  // --- Pagination ---
  if (params?.page !== undefined && params?.page !== null) {
    searchParams.append("page", params.page.toString());
  }
  if (params?.page_size !== undefined && params?.page_size !== null) {
    searchParams.append("page_size", params.page_size.toString());
  }

  // --- Filters ---
  
  // Date Filters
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

  // IDs (Handle number | string | null safely)
  if (params?.employee_id !== undefined && params?.employee_id !== null) {
    searchParams.append("employee_id", params.employee_id.toString());
  }
  
  if (params?.site_id !== undefined && params?.site_id !== null) {
    searchParams.append("site_id", params.site_id.toString());
  }

  // Other String Filters
  if (params?.claim_purpose) searchParams.append("claim_purpose", params.claim_purpose);
  if (params?.claim_category) searchParams.append("claim_category", params.claim_category);
  if (params?.expense_type) searchParams.append("expense_type", params.expense_type);
  if (params?.from_city_name) searchParams.append("from_city_name", params.from_city_name);
  if (params?.to_city_name) searchParams.append("to_city_name", params.to_city_name);

  const query = searchParams.toString();
  const response = await httpClient.get<ClaimApiResponse>(`/claim/all?${query}`);
  
  return response.data;
}

export async function approveClaim(payload: ApproveClaimPayload): Promise<any> {
  const response = await httpClient.post("/claim/approve", payload);
  return response.data;
}

