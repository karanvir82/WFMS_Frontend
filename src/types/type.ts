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
