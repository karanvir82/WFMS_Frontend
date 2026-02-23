import httpClient from "@/lib/api/httpClient";
import { postResponse, UpdateWccStatusPayload, WccResponse } from "../types/wcc.types";

export async function getWccAll(
  params?: {
    page?: number;
    limit?: number;
  }
): Promise<WccResponse> {

  const response = await httpClient.get<WccResponse>(
    "/wcc/all",
    {
      baseURL: "http://31.97.62.78:4010", // ✅ override ONLY here
      params: {
        page: params?.page,
        page_size: params?.limit,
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