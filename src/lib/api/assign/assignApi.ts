// lib/api/assign/assignApi.ts
import { ApiResponse, EmployeeResponse, ReassignParams } from "@/types/assign";
import httpClient from "../httpClient";

export async function getAssign(params?: {
  page?: number;
  page_size?: number;
  fetchAll?: boolean;
  from_date?: string | null;
  to_date?: string | null;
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
  const response = await httpClient.get<EmployeeResponse>("/employee/all?page=1&page_size=1000"); 
  return response.data;
}

// 2. Reassign Work
export async function reassignWork(params: ReassignParams): Promise<any> {
  // The user specified parameters are (query), so we append them to the URL
  const searchParams = new URLSearchParams();
  searchParams.append("new_employee_id", params.new_employee_id.toString());
  searchParams.append("work_site_id", params.work_site_id.toString());
  searchParams.append("type_id", params.type_id.toString());

  const query = searchParams.toString();
  
  // Assuming it's a POST or PUT request. Change method if needed.
  const response = await httpClient.post(`/work/reassign?${query}`);
  return response.data;
}