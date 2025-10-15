export interface Project {
  id: number;
  name: string;
  client: {
    id: number;
    company_name: string;
    display_name: string;
    gst_number?: string;
    state?: string;
    address?: string;
    alternate_address?: string;
    is_active?: number;
    added_by?: any;
    created_at?: string;
  };
  circle: Array<{
    id: number;
    code: string;
    name: string;
  }>;
  site?: any;
  type: Array<{
    id: number;
    name: string;
    activity: Array<{
      id: number;
      name: string;
    }>;
  }>;
  created_by?: {
    id: number;
    name: string;
  };
  created_at: string;
}

export interface Client {
  id: number;
  company_name: string;
  display_name: string;
}

export interface Circle {
  id: number;
  name: string;
}

export interface TypeActivity {
  id: string;
  name: string;
}
export interface ProjectData {
  page: number;
  page_size: number;
  total_count: number;
  total_records: number;
  total_pages: number;
  projects: Project[];
}

export interface ProjectResponse {
  code: number;
  message: string;
  success: boolean;
  data: ProjectData;
}
