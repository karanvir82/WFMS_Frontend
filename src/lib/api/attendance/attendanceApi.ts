import {
  AttendanceResponse,
  AttendanceStatusResponse,
} from "@/types/attendance";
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

export async function getAttendanceStatus(): Promise<AttendanceStatusResponse> {
  const response = await httpClient.get<AttendanceStatusResponse>(
    "/attendance/checkin/status"
  );
  return response.data;
}
