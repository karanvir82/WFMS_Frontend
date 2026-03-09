import { BulkUploadResponse } from "@/types/BulkUpload";
import httpClient from "../httpClient";
import { SiteResponse } from "@/types/site";

export async function getSite(params?: {
  page?: number;
  limit?: number;
  is_all?: boolean;
  search?: string;
}): Promise<SiteResponse> {
  const searchParams = new URLSearchParams();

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

  if (params?.search) {
    searchParams.append("search", params.search);
  }

  const query = searchParams.toString() ? `?${searchParams.toString()}` : "";
  const response = await httpClient.get<SiteResponse>(`/site/all${query}`);
  return response.data;
}

export async function getSiteById(siteId: number): Promise<SiteResponse> {
  const response = await httpClient.get<SiteResponse>(`/site/${siteId}`);
  return response.data;
}

export async function getSitesByProject(
  projectId: number
): Promise<SiteResponse> {
  const response = await httpClient.get<SiteResponse>(
    `/site/project/${projectId}`
  );
  return response.data;
}

export async function createSite(payload: {
  project_id: number | undefined;
  circle_id: number | undefined;
  site_id: string;
  name: string;
  address: string;
  latitude?: number | null;
  longitude?: number | null;
}): Promise<SiteResponse> {
  const response = await httpClient.post<SiteResponse>("/site/create", payload);
  return response.data;
}

export async function deleteSite(siteId: number): Promise<SiteResponse> {
  const response = await httpClient.delete<SiteResponse>(`/site/${siteId}`);
  return response.data;
}
export async function updateSite(
  siteId: number,
  payload: {
    project_id?: number;
    circle_id?: number;
    site_id?: string;
    name?: string;
    address?: string;
    latitude?: number | null;
    longitude?: number | null;
  }
): Promise<SiteResponse> {
  const response = await httpClient.put<SiteResponse>(
    `/site/${siteId}`,
    payload
  );
  return response.data;
}
export const uploadSitesFile = async (
  file: File
): Promise<BulkUploadResponse> => {
  const formData = new FormData();
  formData.append("file", file);

  const response = await httpClient.post<BulkUploadResponse>(
    "/site/bulk/upload",
    formData,
    { headers: { "Content-Type": "multipart/form-data" } }
  );

  return response.data;
};
