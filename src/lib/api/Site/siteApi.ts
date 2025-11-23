import { BulkUploadResponse } from "@/types/BulkUpload";
import httpClient from "../httpClient";
import { SiteResponse } from "@/types/site";

export async function getSite(
  page: number = 0,
  limit: number = 10
): Promise<SiteResponse> {
  const params = new URLSearchParams({
    page: page.toString(),
    limit: limit.toString(),
  });
  const response = await httpClient.get<SiteResponse>(
    `/site/all?${params.toString()}`
  );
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
export const uploadSitesFile = async (file: File): Promise<BulkUploadResponse> => {
  const formData = new FormData();
  formData.append("file", file);

  const response = await httpClient.post<BulkUploadResponse>(
    "/site/bulk/upload",
    formData,
    { headers: { "Content-Type": "multipart/form-data" } }
  );

  return response.data;
};
