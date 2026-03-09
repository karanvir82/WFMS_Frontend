import httpClient from "../httpClient";
import { CircleResponse } from "@/types/circle";
import { Circle } from "@/types/circle";
import { BulkUploadResponse } from "@/types/POBulkUpload";

export async function getCircle(params?: {
  page?: number;
  limit?: number;
  is_all?: boolean;
  search?: string;
}): Promise<CircleResponse> {
  const searchParams = new URLSearchParams();

  if (params?.is_all === true) {
    searchParams.append("is_all", "true");
    searchParams.append("is_active", "1");
  }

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


export const uploadPOFile = async (
  file: File
): Promise<BulkUploadResponse> => {
  const formData = new FormData();
  formData.append("file", file);

  const response = await httpClient.post<BulkUploadResponse>(
    "/po/bulk/upload",
    formData,
    { headers: { "Content-Type": "multipart/form-data" } }
  );

  return response.data;
};
