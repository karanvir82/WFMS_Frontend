import { ProjectResponse } from "@/types/project";
import httpClient from "../httpClient";

export async function getProject(): Promise<ProjectResponse> {
  const response = await httpClient.get<ProjectResponse>("/project/all");
  return response.data;
}
