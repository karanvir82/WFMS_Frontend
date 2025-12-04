"use client";

export interface Circle {
  id: number;
  code: string;
  name: string;
  is_active: number;
  is_all?: boolean;
  created_by: {
    id: number;
    name: string;
  };
  created_at: string;
}

export interface CircleData {
  page: number;
  page_size: number;
  total_count: number;
  total_records: number;
  total_pages: number;
  circles: Circle[];
}

export interface CircleResponse {
  code: number;
  message: string;
  data: CircleData;
  success: boolean;
}
