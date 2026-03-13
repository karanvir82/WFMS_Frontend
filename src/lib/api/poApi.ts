import { PurchaseOrderResponse } from "@/types/purchaseOrder";
import httpClient from "./httpClient";
export async function getPurchaseOrders(params?: {
  page?: number;
  limit?: number;
  is_all?:boolean
  search?:string;
}): Promise<PurchaseOrderResponse> {
  const searchParams = new URLSearchParams();

  if (params?.page !== undefined) {
    searchParams.append("page", params.page.toString());
  }

  if (params?.limit !== undefined) {
    searchParams.append("page_size", params.limit.toString());
  }
  if (params?.is_all !== undefined) {
    searchParams.append("is_all", params.is_all.toString());
  }
  if (params?.search) {
    searchParams.append("search", params.search);
  }

  const query = searchParams.toString() ? `?${searchParams.toString()}` : "";
  const response = await httpClient.get<PurchaseOrderResponse>(
    `/po/all${query}`
  );
  return response.data;
}

export async function createPurchaseOrder(
  poData: any
): Promise<PurchaseOrderResponse> {
  const response = await httpClient.post<PurchaseOrderResponse>(
    "/po/create",
    poData
  );
  return response.data;
}

export async function getPurchaseOrdersByProjectId(
  projectId: number
): Promise<PurchaseOrderResponse> {
  const response = await httpClient.get<PurchaseOrderResponse>(
    `/po/rec/${projectId}`
  );
  return response.data;
}

export async function updatePurchaseOrder(
  poId: number,
  poData: any
): Promise<PurchaseOrderResponse> {
  const response = await httpClient.put<PurchaseOrderResponse>(
    `/po/${poId}`,
    poData
  );
  return response.data;
}
