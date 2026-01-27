// lib/api/site.ts
import { CreateClaimData, CreateClaimResponse, SitesByDateResponse } from "@/types/ReburismentForm";
import httpClient from "../httpClient";


export async function getSitesByDate(
  date: string
): Promise<SitesByDateResponse> {
  const response = await httpClient.get<SitesByDateResponse>(
    `/claim/sites/date`,
    {
      params: { date },
    }
  );

  return response.data;
}
export async function createClaim(payload: CreateClaimData): Promise<CreateClaimResponse> {
  const response = await httpClient.post<CreateClaimResponse>("/claim/create-claim", payload);
  return response.data;
}