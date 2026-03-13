import { useMutation, useQuery } from "@tanstack/react-query";
import { PurchaseOrderResponse } from "@/types/purchaseOrder";
import {
  createPurchaseOrder,
  getPurchaseOrders,
  getPurchaseOrdersByProjectId,
  updatePurchaseOrder,
} from "@/lib/api/poApi";

export function usePurchaseOrders(
  options?: {
    page?: number;
    limit?: number;
   
    enabled?: boolean;
     is_all?:boolean
     search?: string;
  },
  callbacks: {
    onError?: (error: Error) => void;
    onSuccess?: (data: PurchaseOrderResponse) => void;
  } = {}
) {
  const { page = 1, limit = 10, enabled = true,is_all=false, search } = options || {};

  return useQuery<PurchaseOrderResponse, Error>({
    queryKey: ["purchaseOrders", page, limit,is_all, search],
    queryFn: () => getPurchaseOrders({ page, limit ,is_all, search  }),
    enabled,
    meta: callbacks,
    retry: false,
        refetchOnWindowFocus: false,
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

    queryFn: async () => {
      if (!projectId) throw new Error("Project ID is required");

      const res = await getPurchaseOrdersByProjectId(projectId);

      // 🧠 Normalize response shape
      const normalized: PurchaseOrderResponse = {
        code: res.code ?? 200,
        message: res.message ?? "Purchase orders fetched successfully.",
        success: res.success ?? true,
        data: Array.isArray(res.data)
          ? {
              page: 1,
              page_size: res.data.length,
              total_count: res.data.length,
              total_records: res.data.length,
              total_pages: 1,
              columns: [
                "po_number",
                "project",
                "client",
                "circle",
                "po_date",
                "quantity",
                "valid_from",
                "valid_to",
                "location",
              ],
              total_columns: 9,
              default_columns: [
                "po_number",
                "project",
                "client",
                "circle",
                "po_date",
                "quantity",
              ],
              purchase_orders: res.data,
            }
          : res.data, // if already matches expected structure
      };

      return normalized;
    },

    enabled: !!projectId, 
    retry: false,   
    refetchOnWindowFocus: false,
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
      retry: false, 
      
    }
  );
}
