import { AttendanceResponse } from "@/types/attendance";
import httpClient from "../httpClient";

export async function getAttendanceDetails(): Promise<AttendanceResponse> {
  const currentDate = new Date();
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth() + 1;

  const response = await httpClient.get<AttendanceResponse>(
    `/attendance/details?year=${year}&month=${month}`
  );

  return response.data;
}
