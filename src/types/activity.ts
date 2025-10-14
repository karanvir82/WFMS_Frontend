export interface CreatedBy {
  id: number;
  name: string;
}

export interface CreatedActivity {
  id: number;
  name: string;
  is_active: number;
  created_by: CreatedBy;
  created_at: string;
}

export interface ActivityData {
  page: number;
  page_size: number;
  total_count: number;
  total_records: number;
  total_pages: number;
  activities: CreatedActivity[];
}

export interface CreateActivityResponse {
  code: number;
  message: string;
  data: ActivityData;
  success: boolean;
}
