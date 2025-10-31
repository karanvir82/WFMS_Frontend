import { useMutation, useQuery } from "@tanstack/react-query";
import { PurchaseOrderResponse } from "@/types/purchaseOrder";
import {
  createPurchaseOrder,
  getPurchaseOrders,
  getPurchaseOrdersByProjectId,
  updatePurchaseOrder,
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

export function useUpdatePurchaseOrder(callbacks?: {
  onSuccess?: (data: PurchaseOrderResponse) => void;
  onError?: (error: Error) => void;
}) {
  return useMutation<PurchaseOrderResponse, Error, { poId: number; body: any }>(
    {
      mutationKey: ["updatePurchaseOrder"],
      mutationFn: ({ poId, body }) => updatePurchaseOrder(poId, body),
      onSuccess: callbacks?.onSuccess,
      onError: callbacks?.onError,
    }
  );
}
