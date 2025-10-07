import httpClient from "../httpClient";
import { ProjectResponse } from "@/types/project";
import { Project } from "@/types/project";

export async function getProject(): Promise<ProjectResponse> {
  const response = await httpClient.get<ProjectResponse>("/project/all");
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
  payload: Partial<Pick<Project, "name" | "circle" | "type" | "client">>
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
