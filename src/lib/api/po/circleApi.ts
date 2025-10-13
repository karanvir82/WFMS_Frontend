import httpClient from "../httpClient";
import { CircleResponse } from "@/types/circle";
import { Circle } from "@/types/circle";

export async function getCircle(
  page: number = 0,
  limit: number = 10
): Promise<CircleResponse> {
  const params = new URLSearchParams({
    page: page.toString(),
    limit: limit.toString(),
  });
  const response = await httpClient.get<CircleResponse>(
    `/circle/all?${params.toString()}`
  );
  return response.data;
}

//  Get circles by projectId
export async function getCirclesByProject(
  projectId: number
): Promise<CircleResponse> {
  const response = await httpClient.get<CircleResponse>(
    `/project/circle/${projectId}`
  );
  return response.data;
}

export async function getCircleById(circleId: number): Promise<CircleResponse> {
  const response = await httpClient.get<CircleResponse>(`/circle/${circleId}`);
  return response.data;
}

//  Delete circle
export async function deleteCircle(circleId: number): Promise<CircleResponse> {
  const response = await httpClient.delete<CircleResponse>(
    `/circle/${circleId}`
  );
  return response.data;
}

//  Update circle
export async function updateCircle(
  circleId: number,
  payload: Partial<Pick<Circle, "name" | "code">>
): Promise<CircleResponse> {
  const response = await httpClient.put<CircleResponse>(
    `/circle/${circleId}`,
    payload
  );
  return response.data;
}

export async function createCircle(payload: {
  name: string;
  code: string;
}): Promise<CircleResponse> {
  const response = await httpClient.post<CircleResponse>(
    "/circle/create",
    payload
  );
  return response.data;
}
