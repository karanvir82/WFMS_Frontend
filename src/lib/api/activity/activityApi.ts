import { ActivityResponse } from "@/types/activity";
import httpClient from "../httpClient";

export async function createActivity(name: string): Promise<ActivityResponse> {
  const response = await httpClient.post<ActivityResponse>("/activity/create", {
    name,
  });
  return response.data;
}
