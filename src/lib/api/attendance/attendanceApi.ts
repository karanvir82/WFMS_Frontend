import {
  AttendanceResponse,
  AttendanceStatusResponse,
  CheckInResponse,
  CheckInRequest,
} from "@/types/attendance";
import httpClient from "../httpClient";

export async function getAttendanceDetails(
  year?: number,
  month?: number,
  params?: {
    page?: number;
    page_size?: number;
    fetchAll?: boolean;
    date_filter?: string;
    from_date?: string;
    to_date?: string;
    keyword?: string;
    is_export?: boolean;
  }
): Promise<AttendanceResponse> {
  const currentDate = new Date();
  const selectedYear = year || currentDate.getFullYear();
  const selectedMonth = month || currentDate.getMonth() + 1;

  const searchParams = new URLSearchParams();

  // Add year and month parameters only when this is NOT an export request.
  // For exports, the caller passes from_date/to_date and we don't want
  // year/month to override that range on the backend.
  if (!params?.is_export) {
    searchParams.append("year", selectedYear.toString());
    searchParams.append("month", selectedMonth.toString());
  }

if (!params?.fetchAll) {
  if (params?.page !== undefined) {
    searchParams.append("page", params.page.toString());
  }
  if (params?.page_size !== undefined) {
    searchParams.append("page_size", params.page_size.toString());
  }
}


// 👇 ADD FILTERS (independent of pagination)
if (params?.date_filter) {
  searchParams.append("date_filter", params.date_filter);
}

if (params?.from_date) {
  searchParams.append("from_date", params.from_date);
}

if (params?.to_date) {
  searchParams.append("to_date", params.to_date);
}

if (params?.keyword) {
  searchParams.append("keyword", params.keyword);
}

if (params?.is_export) {
  searchParams.append("is_export", "true");
}


  const query = searchParams.toString();
  const response = await httpClient.get<AttendanceResponse>(
    `/attendance/details?${query}`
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
