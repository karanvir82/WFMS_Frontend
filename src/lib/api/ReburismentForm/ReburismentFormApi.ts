// lib/api/site.ts
import { UploadResponse, CreateClaimData, CreateClaimResponse, SitesByDateResponse } from "@/types/ReburismentForm";
import httpClient from "../httpClient";
import { useMutation } from "@tanstack/react-query";
import { ImportData, ImportPayload, ImportResponse } from "@/types/BulkUpload";
import { toast } from "sonner";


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

export interface PreviewResponse {
  data: {
    file_id: string;
    ready_to_insert: number;
    total_rows: number;
    skipped_rows: number;
    unmapped_columns: string[];
    logs: any[];
    error_rows: number;
    duplicate_rows: number;
    mapped_columns: Record<string, string>;
  };
  message: string;
  success: boolean;
  code: number;
}
export interface PreviewStepProps {
  previewData: ImportData;
  onImport: (payload: any) => void;
}
export interface PreviewRowProps {
  label: string;
  sectionKey: string;
  openSection: string | null;
  toggleSection: (key: string) => void;
  details: any;
  previewData: ImportData;
} 




export const previewBulkDisbursement = async (
  payload: ImportPayload
): Promise<PreviewResponse> => {
  const response = await httpClient.post<PreviewResponse>(
    "/claim/bulk-disbursement/preview",
    payload
  );
  return response.data;
};

export const importBulkDisbursement = async (
  payload: ImportPayload
): Promise<ImportResponse> => {
  const response = await httpClient.post<ImportResponse>(
    "/claim/bulk-disbursement/import",
    payload
  );
  return response.data;
};