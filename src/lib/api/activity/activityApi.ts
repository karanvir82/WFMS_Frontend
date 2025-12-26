import { CreateActivityResponse } from "@/types/activity";
import httpClient from "../httpClient";

export async function getActivity(params?: { is_all?: boolean }): Promise<CreateActivityResponse> {
  let url = "/activity/all";
  if (params?.is_all) {
    url += "?is_all=true";
  }
  const response = await httpClient.get<CreateActivityResponse>(url);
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
