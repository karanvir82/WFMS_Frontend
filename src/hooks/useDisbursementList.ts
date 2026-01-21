import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"; // Import mutation tools
import { getDisbursementList, disburseClaim, DisbursePayload } from "@/lib/api/disbursement/disbursementApi";
import { DisbursementParams, DisbursementRecord } from "@/types/disbursement";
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
  });
}

export function useDisburseClaim() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: DisbursePayload }) => 
      disburseClaim(id, payload),
    onSuccess: () => {
      toast.success("Disbursement successful");
      // Refreshes the list to show updated "Paid So Far" and clears inputs
      queryClient.invalidateQueries({ queryKey: ["disbursementList"] });
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || "Failed to process disbursement");
    },
  });
}