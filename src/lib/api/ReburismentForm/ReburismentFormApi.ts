// lib/api/site.ts
import { UploadResponse, CreateClaimData, CreateClaimResponse, SitesByDateResponse } from "@/types/ReburismentForm";
import httpClient from "../httpClient";


export async function getSitesByDate(
  date: string
): Promise<SitesByDateResponse> {
  const response = await httpClient.get<SitesByDateResponse>(
    `/claim/sites/date`,
    {
      params: { date },
    }
  );

  return response.data;
}
// In your API service file (e.g., api/claim.ts)
export async function createClaim(payload: FormData): Promise<CreateClaimResponse> {
  const response = await httpClient.post<CreateClaimResponse>("/claim/create-claim", payload, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
  return response.data;
}

export const uploadBulkDisbursementFile = async (
  file: File
): Promise<UploadResponse> => {
  const formData = new FormData();
  formData.append("file", file);

  const response = await httpClient.post<UploadResponse>(
    "/claim/bulk-disbursement/upload",
    formData,
    {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    }
  );

  return response.data;
};
