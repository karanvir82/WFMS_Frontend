import {
  AttendanceSummaryResponse,
  EmployeeAttendanceResponse,
  AttendanceRecordsResponse,
} from "@/types/Summarize";
import httpClient from "../httpClient";

export async function getAttendanceSummary(params?: {
  page?: number;
  limit?: number;
  is_all?: boolean;
  is_export?: boolean;
  date_filter?: string;
  from_date?: string;
  to_date?: string;
  keyword?: string;
}): Promise<AttendanceSummaryResponse> {
  const searchParams = new URLSearchParams();

  if (params?.page !== undefined) {
    searchParams.append("page", params.page.toString());
  }

  if (params?.limit !== undefined) {
    searchParams.append("page_size", params.limit.toString());
  }

  // Handle boolean flags
  if (params?.is_all !== undefined) {
    searchParams.append("is_all", params.is_all.toString());
  }

  if (params?.is_export !== undefined) {
    searchParams.append("is_export", params.is_export.toString());
  }

  // Add filter params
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

  const query = searchParams.toString() ? `?${searchParams.toString()}` : "";
  const response = await httpClient.get<AttendanceSummaryResponse>(
    `/attendance/summarize${query}`
  );
  return response.data;
}

//////////////////////////////////////

export async function getEmployeeAttendanceCount(params?: {
  year?: number;
  month?: number;
}): Promise<EmployeeAttendanceResponse> {
  const searchParams = new URLSearchParams();

  // Set default values: year=2025, month=12
  const year = params?.year ?? 2025;
  const month = params?.month ?? 12;

  // Required parameters with defaults
  searchParams.append("year", year.toString());
  searchParams.append("month", month.toString());

  const query = `?${searchParams.toString()}`;
  const response = await httpClient.get<EmployeeAttendanceResponse>(
    `/attendance/employees/attendance-count${query}`
  );
  return response.data;
}

export async function getEmployeeAttendanceDetails(params: {
  employeeId: number;
  page?: number;
  limit?: number;
}): Promise<AttendanceRecordsResponse> {
  const { employeeId, page, limit } = params;

  const searchParams = new URLSearchParams();

  // Handle pagination parameters
  if (page !== undefined) {
    searchParams.append("page", page.toString());
  }

  if (limit !== undefined) {
    searchParams.append("page_size", limit.toString());
  }

  const query = searchParams.toString() ? `?${searchParams.toString()}` : "";

  const response = await httpClient.get<AttendanceRecordsResponse>(
    `/attendance/details/${employeeId}${query}`
  );
  return response.data;
}
