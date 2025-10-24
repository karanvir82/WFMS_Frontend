// api/workSiteApi.ts
import httpClient from "../httpClient";
import { WorkSiteResponse } from "@/types/attendanceDetail";

export async function getWorkSitesByEmployeeAndDate(
  employeeId: number,
  date: string
): Promise<WorkSiteResponse> {
  const response = await httpClient.get<WorkSiteResponse>(
    `/work/sites/${employeeId}?date=${date}`
  );
  return response.data;
}
