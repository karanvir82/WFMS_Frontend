import httpClient from "../httpClient";
import { CircleResponse } from "@/types/circle";
import { Circle } from "@/types/circle";

// ✅ 1️⃣ Update API to support optional pagination
export async function getCircle(params?: {
  page?: number;
  limit?: number;
  is_all?: boolean;
}): Promise<CircleResponse> {
  const searchParams = new URLSearchParams();

  // Only add is_active parameter when is_all is true
  if (params?.is_all === true) {
    searchParams.append("is_all", "true");
    searchParams.append("is_active", "1"); // Only active circles when fetching all
  }

  // For pagination mode (is_all is false or undefined)
  // We should still send page and limit parameters
  if (params?.page !== undefined) {
    searchParams.append("page", params.page.toString());
  }

  if (params?.limit !== undefined) {
    searchParams.append("page_size", params.limit.toString());
  }

  const query = searchParams.toString() ? `?${searchParams.toString()}` : "";
  const response = await httpClient.get<CircleResponse>(`/circle/all${query}`);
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
