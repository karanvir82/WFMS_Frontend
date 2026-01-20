import { ClaimSiteResponse } from "@/types/reburisment_workDetail";
import httpClient from "../httpClient";


export async function getClaimsBySite(siteId: number): Promise<ClaimSiteResponse> {
  const response = await httpClient.get<ClaimSiteResponse>(
    `/claim/by-site/${siteId}`
  );
  return response.data;
}