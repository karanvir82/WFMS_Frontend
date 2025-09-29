import { useQuery } from '@tanstack/react-query';import { PurchaseOrderResponse } from '@/types/purchaseOrder';
import { getPurchaseOrders } from '@/lib/api/po/poApi';


export function usePurchaseOrders() {
  return useQuery<PurchaseOrderResponse, Error>({
    queryKey: ['purchaseOrders'],   // must be an array
    queryFn: getPurchaseOrders,     // the async function
  });
}

