export interface CreatedBy {
  id: number;
  name: string;
}

export interface CreatedType {
  id: number;
  name: string;
  is_active: number;
  created_by: CreatedBy;
  created_at: string;
}

export interface PaginatedTypeData {
  page: number;
  page_size: number;
  total_count: number;
  total_records: number;
  total_pages: number;
  types: CreatedType[];
}

export interface CreateTypeResponse {
  code: number;
  message: string;
  data: PaginatedTypeData;
  success: boolean;
}

//  Request structure for creating a Work Assignment
export interface WorkAssignRequest {
  po_id: number | null;
  client_id: number;
  project_id: number;
  circle_id: number;
  employee: EmployeeWorkAssign[];
}

// 👇 Each employee’s work assignment details
export interface EmployeeWorkAssign {
  id: number; // Employee ID
  site: SiteRef[];
  type: TypeRef[];
}

// 👇 Reference to a site
export interface SiteRef {
  id: number;
}

// 👇 Reference to a type and its activities
export interface TypeRef {
  id: number; // Type ID
  activity: ActivityRef[];
}

// 👇 Reference to an activity
export interface ActivityRef {
  id: number;
}

//  Generic API response for /work/assign
export interface WorkAssignResponse {
  code: number;
  message: string;
  success: boolean;
  data?: any; // optional additional backend data
}
