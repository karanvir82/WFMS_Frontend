import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"; // Import mutation tools
import { getDisbursementList, disburseClaim, DisbursePayload } from "@/lib/api/disbursement/disbursementApi";
import {
  DisbursementParams,
  DisbursementRecord,
} from "@/features/reimbursement/disbursement/types/disbursement.types";
import { toast } from "sonner";

export function useDisbursementList(
  params: DisbursementParams,
  options?: { enabled?: boolean }
) {
  return useQuery({
    queryKey: ["disbursementList", params],
    queryFn: async () => {
      const response = await getDisbursementList(params);
      const data = response.data;

      // Map API nested structure to Flat UI structure
      const mappedRecords: DisbursementRecord[] = data.records.map((item) => ({
        id: item.id,
        employee_name: item.employee?.employee_name || "-",
        reported_manager: item.reporting_manager?.name || "-",
        circle: item.circle?.name || "-",
        total_amount: item.total_amount,
        paid_so_far: item.amount_disbursed, // Mapping API 'amount_disbursed' to UI concept
        remarks: item.remarks,
        payment_history: item.payment_history || [],
        original: item, // Keep full object for popups/modals
      }));

      return {
        records: mappedRecords,
        totalCount: data.total_records,
        page: data.page,
        pageSize: data.page_size,
        totalPages: Math.ceil(data.total_records / data.page_size),
      };
    },
    enabled: options?.enabled !== false,
    refetchOnWindowFocus: false,
    retry: false,

  });
}

export function useDisburseClaim() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, payload }: { id: number; payload: DisbursePayload }) => {
      // FIX: Cast 'as any' so TypeScript lets us access .data and .status
      const response = await disburseClaim(id, payload) as any;

      // Determine the actual data body
      const apiData = response?.data || response;

      // CHECK 1: HTTP Status
      if (response?.status && response.status >= 400) {
        throw response;
      }

      // CHECK 2: Custom API Logic
      if (apiData?.success === false) {
        throw { 
          response: { 
            data: apiData,
            status: apiData?.code || 400 
          } 
        };
      }

      return response;
    },
    onSuccess: () => {
      toast.success("Disbursement successful");
      queryClient.invalidateQueries({ queryKey: ["disbursementList"] });
    },
    onError: (error: any) => {
      const message = error?.response?.data?.message || "Failed to process disbursement";
      toast.error(message);
    },
  });
}