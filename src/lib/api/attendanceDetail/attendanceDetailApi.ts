// api/workSiteApi.ts
import httpClient from "../httpClient";
import {
  WorkSiteResponse,
  GeoTrackingResponse,
  WorkSiteActivitiesResponse,
  WorkApproveData,
  WorkApproveResponse,
} from "@/types/attendanceDetail";

export async function getWorkSitesByEmployeeAndDate(
  employeeId: number,
  date: string
): Promise<WorkSiteResponse> {
  const response = await httpClient.get<WorkSiteResponse>(
    `/work/sites/${employeeId}?date=${date}`
  );
  return response.data;
}
export async function getGeoTrackingByEmployeeAndDate(
  employeeId: number,
  date: string
): Promise<GeoTrackingResponse> {
  const response = await httpClient.get<GeoTrackingResponse>(
    `/geo-tracking/locations?employee_id=${employeeId}&date=${date}`
  );
  return response.data;
}

export async function getWorkSiteProgressByEmployeeAndDate(
  workSiteId: number,
  employeeId: number,
  date: string
): Promise<WorkSiteActivitiesResponse> {
  const response = await httpClient.get<WorkSiteActivitiesResponse>(
    `/work/site/progress/${workSiteId}?employee_id=${employeeId}&date=${date}`
  );
  return response.data;
}

export async function postWorkApprove(
  payload: WorkApproveData
): Promise<WorkApproveResponse> {
  const response = await httpClient.post<WorkApproveResponse>(
    `/work/approve`,
    payload
  );
  return response.data;
}
