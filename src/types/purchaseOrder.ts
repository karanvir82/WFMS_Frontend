export interface Activity {
  id: number;
  name: string;
  amount: number;
}


export interface Type {
  id: number;
  name: string;
  activities: Activity[];
}

export interface Circle {
  id: number;
  name: string;
  code: string;
}

export interface Client {
  id: number;
  name: string;
}

export interface Project {
  id: number;
  name: string;
}

export interface PurchaseOrder {
  id: number;
  po_number: string;
  po_date: string;
circle: Circle[]; 
  client: Client;
  project: Project;
  quantity: number;
  valid_from: string | null;
  valid_to: string | null;
  location: string | null;
  created_at: string;
  types: Type[];
    is_milestone_po: number | null;
}

export interface PurchaseOrderResponse {
  code: number;
  message: string;
  data: {
    page: number;
    page_size: number;
    total_count: number;
    total_records: number;
    total_pages: number;
    columns: string[];
    total_columns: number;
    default_columns: string[];
    purchase_orders: PurchaseOrder[];
  };
  success: boolean;
}
