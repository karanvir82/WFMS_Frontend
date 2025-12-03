import httpClient from "../httpClient";
import { ProjectResponse } from "@/types/project";
import { Project } from "@/types/project";

// ✅ projectApi.ts
export async function getProject(params?: {
  page?: number;
  limit?: number;
  fetchAll?: boolean;
}): Promise<ProjectResponse> {
  const searchParams = new URLSearchParams();

  if (!params?.fetchAll) {
    if (params?.page !== undefined) {
      searchParams.append("page", params.page.toString());
    }
    if (params?.limit !== undefined) {
      searchParams.append("page_size", params.limit.toString());
    }
  }

  const query = searchParams.toString() ? `?${searchParams.toString()}` : "";
  const response = await httpClient.get<ProjectResponse>(
    `/project/all${query}`
  );
  return response.data;
}

export async function getProjectsByClient(
  clientId: number
): Promise<ProjectResponse> {
  const response = await httpClient.get<ProjectResponse>(
    `/project/client/${clientId}`
  );
  return response.data;
}

export async function getProjectById(
  projectId: number
): Promise<ProjectResponse> {
  const response = await httpClient.get<ProjectResponse>(
    `/project/${projectId}`
  );
  return response.data;
}

export async function createProject(payload: {
  client_id: number;
  name: string;
  circle_ids?: number[];
  type_ids?: number[];
}): Promise<ProjectResponse> {
  const response = await httpClient.post<ProjectResponse>(
    "/project/create",
    payload
  );
  return response.data;
}

export async function updateProject(
  projectId: number,
  payload: Partial<Pick<Project, "name" | "circle" | "client">>
): Promise<ProjectResponse> {
  const response = await httpClient.put<ProjectResponse>(
    `/project/${projectId}`,
    payload
  );
  return response.data;
}

export async function deleteProject(
  projectId: number
): Promise<ProjectResponse> {
  const response = await httpClient.delete<ProjectResponse>(
    `/project/${projectId}`
  );
  return response.data;
}
