// types/role.ts

export interface AccessLevel {
  access_id: number;
  access: string;
}

export interface Feature {
  feature_id: number;
  feature_name: string;
  access_levels: AccessLevel[];
}

export interface CreatedBy {
  id: number;
  name: string;
}

export interface Role {
  id: number;
  role_name: string;
  description: string;
  is_all: boolean;
  is_active: number;
  created_by: CreatedBy;
  created_at: string;
  features: Feature[];
}

export interface RolePagination {
  page: number;
  page_size: number;
  total_count: number;
  total_pages: number;
  total_records: number;
  roles: Role[];
}

export interface RoleResponse {
  code: number;
  message: string;
  success: boolean;
  data?: RolePagination;
}
export interface DeleteRoleResponse {
  success: boolean;
  message: string;
}
