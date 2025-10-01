import httpClient from "../httpClient";
import { SiteResponse } from "@/types/site";

export async function getSite(): Promise<SiteResponse> {
  const response = await httpClient.get<SiteResponse>("/site/all");
  return response.data;
}
