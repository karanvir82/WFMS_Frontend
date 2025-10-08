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

export async function getActivitiesByProjectType(
  projectId: number,
  typeId: number
): Promise<CreateActivityResponse> {
  const response = await httpClient.get<CreateActivityResponse>(
    `/activity/project-type?project_id=${projectId}&type_id=${typeId}`
  );
  return response.data;
}
