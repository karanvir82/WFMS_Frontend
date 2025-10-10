import { useMutation, useQuery } from "@tanstack/react-query";
import { PurchaseOrderResponse } from "@/types/purchaseOrder";
import {
  createPurchaseOrder,
  getPurchaseOrders,
  getPurchaseOrdersByProjectId,
} from "@/lib/api/poApi";

export function usePurchaseOrders() {
  return useQuery<PurchaseOrderResponse, Error>({
    queryKey: ["purchaseOrders"],
    queryFn: getPurchaseOrders,
  });
}

export function useCreatePurchaseOrder() {
  return useMutation<PurchaseOrderResponse, Error, any>({
    mutationKey: ["createPurchaseOrder"],
    mutationFn: createPurchaseOrder,
  });
}

export function usePurchaseOrdersByProjectId(projectId?: number) {
  return useQuery<PurchaseOrderResponse, Error>({
    queryKey: ["purchaseOrders", projectId],
    queryFn: () => getPurchaseOrdersByProjectId(projectId!),
    enabled: !!projectId, // only run if projectId is defined
  });
}
