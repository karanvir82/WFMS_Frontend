"use client";
export interface Circle {
  id: number;
  name: string;
  code: string;
  is_active: number;
  created_by?: {
    id: number;
    name: string;
  };
  created_at: string;
}

export interface CircleResponse {
  code: number;
  message: string;
  data: Circle[];
  success: boolean;
}
