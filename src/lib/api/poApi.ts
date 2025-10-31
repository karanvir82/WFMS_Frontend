import { PurchaseOrderResponse } from "@/types/purchaseOrder";
import httpClient from "./httpClient";

export async function getPurchaseOrders(): Promise<PurchaseOrderResponse> {
  const response = await httpClient.get<PurchaseOrderResponse>("/po/all");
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
