import {
  AttendanceResponse,
  AttendanceStatusResponse,
  CheckInResponse,
  CheckInRequest,
} from "@/types/attendance";
import httpClient from "../httpClient";

export async function getAttendanceDetails(
  year?: number,
  month?: number
): Promise<AttendanceResponse> {
  const currentDate = new Date();
  const selectedYear = year || currentDate.getFullYear();
  const selectedMonth = month || currentDate.getMonth() + 1;

  const response = await httpClient.get<AttendanceResponse>(
    `/attendance/details?year=${selectedYear}&month=${selectedMonth}`
  );
  return response.data;
}

export async function checkInAttendance(
  payload: CheckInRequest
): Promise<CheckInResponse> {
  const response = await httpClient.post<CheckInResponse>(
    "/attendance/checkin",
    payload
  );
  return response.data;
}

export async function checkOutAttendance(
  payload: CheckInRequest
): Promise<CheckInResponse> {
  const response = await httpClient.post<CheckInResponse>(
    "/attendance/checkout",
    payload
  );
  return response.data;
}

export async function getAttendanceStatus(): Promise<AttendanceStatusResponse> {
  const response = await httpClient.get<AttendanceStatusResponse>(
    "/attendance/checkin/status"
  );
  return response.data;
}

import { ApproveAttendanceResponse } from "@/types/attendance";

export async function approveAttendance(
  attendanceId: number,
  payload: { status: number; remarks: string }
): Promise<ApproveAttendanceResponse> {
  const response = await httpClient.post<ApproveAttendanceResponse>(
    `/attendance/approve/${attendanceId}`,
    payload
  );
  return response.data;
}
import { ApprovalStatusResponse } from "@/types/attendance";

export async function getApprovalStatuses(): Promise<ApprovalStatusResponse> {
  const response = await httpClient.get<ApprovalStatusResponse>(
    "/attendance/statuses"
  );
  return response.data;
}
