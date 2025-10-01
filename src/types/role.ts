export interface Role {
  id: number;
  name: string;
  is_active: number; // 1 = active, 0 = inactive
  status: "Active" | "Inactive";
  created_at?: string;
  updated_at?: string;
}

export interface RoleResponse {
  code: number;
  message: string;
  data: Role[];
  success: boolean;
}
