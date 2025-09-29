export interface Activity {
  id: number;
  name: string;
}

export interface Type {
  id: number;
  name: string;
  activities: Activity[];
}

export interface PurchaseOrder {
  id: number;
  po_number: string;
  po_date: string;
  circle_id: number | null;
  client_id: number;
  project_id: number;
  quantity: number;
  valid_from: string;
  valid_to: string;
  location: string;
  created_at: string;
  types: Type[];
}

export interface PurchaseOrderResponse {
  code: number;
  message: string;
  data: PurchaseOrder[];
  success: boolean;
}