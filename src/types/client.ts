"use client";
export interface Client {
  id: number;
  company_name: string;
  display_name: string;
  gst_number: string;
  state: string;
  address: string;
  alternate_address: string | null;
  is_active: number;
  added_by: {
    id: number;
    name: string;
  };
  created_at: string;
}

export interface ClientResponse {
  code: number;
  message: string;
  data: Client[];
  success: boolean;
}
