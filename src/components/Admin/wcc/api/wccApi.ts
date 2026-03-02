import httpClient from "@/lib/api/httpClient";
import { postResponse, UpdateWccStatusPayload, WccFilter, WccResponse } from "../types/wcc.types";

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
    {
      baseURL: "http://31.97.62.78:4010",
    }
  );

  return response.data;
}