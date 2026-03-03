import httpClient from "@/lib/api/httpClient";
import { postResponse, PreviewResponse, UpdateWccStatusPayload, UploadResponse, WccFilter, WccResponse } from "../types/wcc.types";
import { ImportPayload, ImportResponse } from "@/types/BulkUpload";

export async function getWccAll(
  po_id: number,
  params?: WccFilter
): Promise<WccResponse> {
  const response = await httpClient.get<WccResponse>(
    `/wcc/${po_id}/all`,
    {
      params: {
        page: params?.page,
        page_size: params?.limit,
        from_date: params?.from_date,
        to_date: params?.to_date,
        date: params?.date,
        site_id: params?.site_id,
        wcc_status: params?.wcc_status,
        columns: params?.columns,
        is_all: params?.is_all,
        view_type: params?.view_type,
        work_done_filter: params?.work_done_filter,
        wcc_recieveing_amt_filter: params?.wcc_recieveing_amt_filter,
      },
    }
  );

  return response.data;
}


export async function updateWccStatus(
  payload: UpdateWccStatusPayload
): Promise<postResponse> {

  const response = await httpClient.post<postResponse>(
    "/wcc/submit",
    payload,
    
  );

  return response.data;
}

export const uploadBulkWccFile = async (
  file: File
): Promise<UploadResponse> => {
  const formData = new FormData();
  formData.append("file", file);

  const response = await httpClient.post<UploadResponse>(
    "/wcc/bulk/upload",
    formData,
    {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    }
  );

  return response.data;
};

export const previewBulkWcc = async (
  payload: ImportPayload
): Promise<PreviewResponse> => {
  const response = await httpClient.post<PreviewResponse>(
    "/wcc/bulk/preview",
    payload
  );
  return response.data;
};

export const importBulkWcc = async (
  payload: ImportPayload
): Promise<ImportResponse> => {
  const response = await httpClient.post<ImportResponse>(
    "/wcc/bulk/import",
    payload
  );
  return response.data;
};