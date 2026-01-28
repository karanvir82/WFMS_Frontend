import { ApproveClaimRequest, ApproveClaimResponse, ClaimSiteResponse } from "@/types/reburisment_workDetail";
import httpClient from "../httpClient";


export async function getClaimsBySite(siteId: number): Promise<ClaimSiteResponse> {
  const response = await httpClient.get<ClaimSiteResponse>(
    `/claim/by-site/${siteId}`
  );
  return response.data;
}


export async function postClaimApprove(
  payload: ApproveClaimRequest
): Promise<ApproveClaimResponse> {
  const response = await httpClient.post<ApproveClaimResponse>(
    `/claim/approve`,
    payload
  );
  return response.data;
}