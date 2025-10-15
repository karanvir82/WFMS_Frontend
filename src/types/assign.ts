// Types
export interface OpenTask {
  id: string;
  employee: string;
  startDate: string;
  project: string;
  siteId: string;
  type: string;
  status: "WIP" | "COMPLETED" | "OPEN";
}

export interface ApiResponse {
  code: number;
  message: string;
  data: {
    page: number;
    page_size: number;
    total_count: number;
    total_records: number;
    total_pages: number;
    records: {
      id: number;
      employee: { id: number; name: string };
      project: { id: number; client: number; name: string };
      site: { id: number; name: string };
      type: {
        id: number;
        name: string;
        activity: { id: number; name: string }[];
      }[];
      circle: { id: number; name: string };
      status: "WIP" | "COMPLETED" | "OPEN";
      assigned_by: { id: number; name: string };
      started_at: string;
      completed_at: string;
      created_at: string;
      updated_at: string;
    }[];
  };
  success: boolean;
}
