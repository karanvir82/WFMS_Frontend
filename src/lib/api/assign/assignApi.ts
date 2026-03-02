// lib/api/assign/assignApi.ts
import { ApiResponse, CancelRequest, EmployeeResponse, ReassignParams } from "@/types/assign";
import httpClient from "../httpClient";

export async function getAssign(params?: {
  page?: number;
  page_size?: number;
  fetchAll?: boolean;
  from_date?: string | null;
  to_date?: string | null;
  date_filter?:string;
      employee_id?:string|null;
    project_id?:string|null;
    site_id?:string|null;
    type_id?:string|null;
}): Promise<ApiResponse> {
  const searchParams = new URLSearchParams();

  // Add pagination parameters if not fetching all
  if (!params?.fetchAll) {
    if (params?.page !== undefined) {
      searchParams.append("page", params.page.toString());
    }
    if (params?.page_size !== undefined) {
      searchParams.append("page_size", params.page_size.toString());
    }
  }
  if (params?.from_date) {
    searchParams.append("from_date", params.from_date);
  }
    if (params?.date_filter) {
    searchParams.append("date_filter", params.date_filter);
  }
    if (params?.employee_id) {
    searchParams.append("employee_id", params.employee_id);
  }
      if (params?.site_id) {
    searchParams.append("site_id", params.site_id);
  }
      if (params?.type_id) {
    searchParams.append("type_id", params.type_id);
  }
      if (params?.project_id) {
    searchParams.append("project_id", params.project_id);
  }

  
  if (params?.to_date) {
    searchParams.append("to_date", params.to_date);
  }

  const query = searchParams.toString();
  const url = query ? `/work/all?${query}` : "/work/all";

  const response = await httpClient.get<ApiResponse>(url);
  return response.data;
}

// 1. Get All Employees
export async function getEmployees(): Promise<EmployeeResponse> {
  // Fetching a large page_size to simulate "All" for the dropdown search
  // Adjust 'page_size' based on your total employee count or if backend supports 'fetchAll'
  const response = await httpClient.get<EmployeeResponse>("/employee/my-team"); 
  return response.data;
}

// 2. Reassign Work
export async function reassignWork(params: ReassignParams): Promise<any> {
  const response = await httpClient.post(`/work/reassign`, params);
  return response.data;
}

// 3. Cancel Work
export async function cancelWork(params: CancelRequest): Promise<any> {
  const response = await httpClient.post(`/work/cancel`, params);
  return response.data;
}
