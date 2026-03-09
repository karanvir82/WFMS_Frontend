import httpClient from "../httpClient";
import { ProjectResponse } from "@/types/project";
import { Project } from "@/types/project";

// ✅ projectApi.ts
export async function getProject(params?: {
  page?: number;
  limit?: number;
  is_all?: boolean; // Changed from fetchAll to is_all
  search?: string;
}): Promise<ProjectResponse> {
  const searchParams = new URLSearchParams();

  // Only add is_active parameter when is_all is true
  if (params?.is_all === true) {
    searchParams.append("is_all", "true");
    searchParams.append("is_active", "1"); // Only active projects when fetching all
  }

  // For pagination mode (is_all is false or undefined)
  // We should still send page and limit parameters
  if (params?.page !== undefined) {
    searchParams.append("page", params.page.toString());
  }

  if (params?.limit !== undefined) {
    searchParams.append("page_size", params.limit.toString());
  }
  if (params?.search) {
    searchParams.append("search", params.search);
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
