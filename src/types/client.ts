export interface Client {
  id: number;
  company_name: string;
  display_name: string;
  gst_number: string;
  state: string;
  address: string;
  alternate_address: string | null;
  is_active: number;
  is_all: boolean;
  added_by: {
    id: number;
    name: string;
  };
  created_at: string;
}

export interface ClientData {
  page: number;
  page_size: number;
  total_count: number;
  total_records: number;
  total_pages: number;
  clients: Client[];
}

export interface ClientResponse {
  code: number;
  message: string;
  success: boolean;
  data: ClientData;
}
