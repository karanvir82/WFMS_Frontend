// services/workdone.service.ts

import httpClient from "@/lib/api/httpClient";
import { SubmitWorkDonePayload, postResponse,  WDSubmissionLockPayload,  WorkAssignmentResponse } from "../types/workdone.types";



export async function getWorkDoneAll(
  params?: {
    page?: number;
    limit?: number;
  }
): Promise<WorkAssignmentResponse> {

  const response = await httpClient.get<WorkAssignmentResponse>(
    "/wd/all",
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

export async function getWorkDoneSubmissionall(
  params?: {
    page?: number;
    limit?: number;
  }
): Promise<WorkAssignmentResponse> {

  const response = await httpClient.get<WorkAssignmentResponse>(
    "/wd/submission/all",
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

export async function submitWorkDoneMV(
  payload: SubmitWorkDonePayload[]
): Promise<postResponse> {

  const response = await httpClient.post<postResponse>(
    "/wd/submission/mv",
    payload,
    {
      baseURL: "http://31.97.62.78:4010",
    }
  );

  return response.data;
}

export async function lockWdSubmission(
  payload: WDSubmissionLockPayload
): Promise<postResponse> {

  const response = await httpClient.post<postResponse>(
    "/wd/submission/lock",
    payload,
    {
      baseURL: "http://31.97.62.78:4010",
    }
  );

  return response.data;
}

export async function revertWdSubmission(
  payload: WDSubmissionLockPayload
): Promise<postResponse> {

  const response = await httpClient.post<postResponse>(
    "/wd/submission/revert",
    payload,
    {
      baseURL: "http://31.97.62.78:4010",
    }
  );

  return response.data;
}