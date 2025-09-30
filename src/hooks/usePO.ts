import { useMutation, useQuery } from '@tanstack/react-query';import { PurchaseOrderResponse } from '@/types/purchaseOrder';
import { createPurchaseOrder, getPurchaseOrders } from '@/lib/api/poApi';


export function usePurchaseOrders() {
  return useQuery<PurchaseOrderResponse, Error>({
    queryKey: ['purchaseOrders'],   
    queryFn: getPurchaseOrders,    
  });
}

export function useCreatePurchaseOrder() {
  return useMutation<PurchaseOrderResponse, Error, any>({
    mutationKey: ['createPurchaseOrder'],
    mutationFn: createPurchaseOrder,
  });
}





