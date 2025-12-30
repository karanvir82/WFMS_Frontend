import {
  CreateTypeResponse,
  WorkAssignRequest,
  WorkAssignResponse,
} from "@/types/type";
import httpClient from "./httpClient";

export async function getType(params?: { is_all?: boolean }): Promise<CreateTypeResponse> {
  let url = "/type/all";
  if (params?.is_all) {
    url += "?is_all=true";
  }
  const response = await httpClient.get<CreateTypeResponse>(url);
  return response.data;
}
export async function createType(name: string): Promise<CreateTypeResponse> {
  const response = await httpClient.post<CreateTypeResponse>("/type/create", [
    { name },
  ]);
  return response.data;
}

export async function getTypesByProject(
  projectId: number
): Promise<CreateTypeResponse> {
  const response = await httpClient.get<CreateTypeResponse>(
    `/type/project/${projectId}`
  );
  return response.data;
}

export async function getTypesByPO(poId: number): Promise<CreateTypeResponse> {
  const response = await httpClient.get<CreateTypeResponse>(`/type/po/${poId}`);
  return response.data;
}

export async function createWorkAssignment(
  payload: WorkAssignRequest
): Promise<WorkAssignResponse> {
  const response = await httpClient.post<WorkAssignResponse>(
    "/work/assign",
    payload
  );
  return response.data;
}
