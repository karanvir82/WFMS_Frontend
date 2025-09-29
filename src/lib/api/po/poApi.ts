import { PurchaseOrderResponse } from '@/types/purchaseOrder';
import httpClient from '../httpClient';


export async function getPurchaseOrders(): Promise<PurchaseOrderResponse> {
  const response = await httpClient.get<PurchaseOrderResponse>('/po/all');
  return response.data;
}

