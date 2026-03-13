// services/workdone.service.ts

import httpClient from "@/lib/api/httpClient";
import { SubmitWorkDonePayload, postResponse,  WDSubmissionLockPayload,  WorkAssignmentResponse, WorkDoneFilters, WDSubmissionRevertPayLoad } from "../types/workdone.types";



export async function getWorkDoneAll(
  params?: WorkDoneFilters
): Promise<WorkAssignmentResponse> {

  const response = await httpClient.get<WorkAssignmentResponse>(
    "/wd/all",
    {
      params,
    }
  );

  return response.data;
}

export async function getWorkDoneSubmissionall(
  params?: WorkDoneFilters
): Promise<WorkAssignmentResponse> {

  const response = await httpClient.get<WorkAssignmentResponse>(
    "/wd/submission/all",
    {
      params,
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
   
  );

  return response.data;
}

export async function lockWdSubmission(
  payload: WDSubmissionLockPayload
): Promise<postResponse> {

  const response = await httpClient.post<postResponse>(
    "/wd/submission/lock",
    payload,
  
  );

  return response.data;
}

export async function revertWdSubmission(
  payload: WDSubmissionRevertPayLoad
): Promise<postResponse> {

  const response = await httpClient.post<postResponse>(
    "/wd/submission/revert",
    payload,
  
  );

  return response.data;
}