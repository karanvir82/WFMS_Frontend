import { CreateActivityResponse } from "@/types/activity";
import httpClient from "../httpClient";

export async function getActivity(): Promise<CreateActivityResponse> {
  const response =
    await httpClient.get<CreateActivityResponse>("/activity/all");
  return response.data;
}

export async function createActivity(
  name: string
): Promise<CreateActivityResponse> {
  const response = await httpClient.post<CreateActivityResponse>(
    "/activity/create",
    [{ name }]
  );
  return response.data;
}

export async function getActivitiesByPoType(
  poId: number,
  typeId: number
): Promise<CreateActivityResponse> {
  const response = await httpClient.get<CreateActivityResponse>(
    `/activity/po-type?po_id=${poId}&type_id=${typeId}`
  );
  return response.data;
}
