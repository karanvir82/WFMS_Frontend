import httpClient from "../httpClient";
import {
  DisbursementApiResponse,
  DisbursementParams,
} from "@/features/reimbursement/disbursement/types/disbursement.types";

export async function getDisbursementList(params?: DisbursementParams): Promise<DisbursementApiResponse> {
  const searchParams = new URLSearchParams();

  // Pagination
  if (params?.page) searchParams.append("page", params.page.toString());
  if (params?.page_size) searchParams.append("page_size", params.page_size.toString());

  // Date Filters
  if (params?.date) searchParams.append("date", params.date);
  if (params?.date_filter) searchParams.append("date_filter", params.date_filter);
  if (params?.from_date) searchParams.append("from_date", params.from_date);
  if (params?.to_date) searchParams.append("to_date", params.to_date);
if (params?.is_export) searchParams.append('is_export', params.is_export.toString());


  // Note: The provided API spec does not list 'keyword' or 'search'. 
  // If the backend supports it later, append it here.

  const query = searchParams.toString();
  const response = await httpClient.get<DisbursementApiResponse>(`/claim/disbursement/list?${query}`);
  
  return response.data;
}

export interface DisbursePayload {
  amount_disbursed: number;
  remarks: string;
}

export async function disburseClaim(claimId: number, payload: DisbursePayload) {
  // POST /claim/disburse/{claim_id}
  const response = await httpClient.post(`/claim/disburse/${claimId}`, payload);
  return response.data;
}