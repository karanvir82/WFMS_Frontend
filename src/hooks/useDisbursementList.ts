import { useQuery } from "@tanstack/react-query";
import { getDisbursementList } from "@/lib/api/disbursement/disbursementApi";
import { DisbursementParams, DisbursementRecord } from "@/types/disbursement";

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