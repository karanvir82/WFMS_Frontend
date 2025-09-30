interface Project {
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

interface Client {
  id: number;
  company_name: string;
  display_name: string;
}

interface Circle {
  id: number;
  name: string;
}

interface TypeActivity {
  id: string;
  name: string;
}
interface ProjectResponse {
  code: number;
  message: string;
  data: Project[];
  clients: Client[];
  circles: Circle[];
  types_activities: TypeActivity[];
  total_records: number;
  success: boolean;
}
