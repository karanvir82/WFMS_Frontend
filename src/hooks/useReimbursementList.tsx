import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getClaims, approveClaim } from "@/lib/api/reimbursement/reimbursementListApi";
import { ClaimParams, ReimbursementRecord, ApproveClaimPayload } from "@/types/Reburisment";
import { toast } from "sonner";

// Helper to format date dd-mm-yyyy
const formatDate = (dateString: string) => {
  if (!dateString) return "-";
  try {
    const date = new Date(dateString);
    return date
      .toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      })
      .replace(/\//g, "-");
  } catch (e) {
    return dateString;
  }
};

export function useClaims(
  params: ClaimParams,
  options?: { enabled?: boolean }
) {
  return useQuery({
    queryKey: ["claims", params],
    queryFn: async () => {
      const response = await getClaims(params);
      const apiData = response.data; 
      const records = apiData.records || [];

      const mappedRecords = records.map((claim: ReimbursementRecord) => {
        const siteNames = claim.sites.map(s => s.site_name).join(", ");
        
        // MAP UPDATE: Added expense_id here
        const subExpenses = claim.expenses.map((expense) => ({
          expense_id: expense.expense_id, // <--- CRITICAL ADDITION
          site_no: siteNames || "-", 
          type: expense.expense_type,
          amount: expense.claimed_amount,
          amount_per_site: expense.amount_per_site,
          approved_amount: expense.final_approved_amount  
          
        }));

        const displaySiteId = claim.sites.length > 0 
            ? claim.sites[0].site_name + (claim.sites.length > 1 ? ` (+${claim.sites.length - 1})` : "")
            : "-";

        return {
          id: claim.id,
          date: formatDate(claim.date),
          employee_name: claim.employee?.employee_name || "-", 
          site_id: displaySiteId, 
          from: claim.travelling_from || "-",
          to: claim.travelling_to || "-",
          amount: claim.total_amount,
          approved_amount: claim.total_amount, 
          status: claim.status,
          sub_expenses: subExpenses,
          original: claim 
        };
      });

      return {
        records: mappedRecords,
        totalCount: apiData.total_count,
        page: apiData.page,
        pageSize: apiData.page_size,
        totalPages: apiData.total_pages,
      };
    },
    enabled: options?.enabled !== false,
    refetchOnWindowFocus: false,
    retry: false,
  });
}

// NEW HOOK
export function useApproveClaim() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: ApproveClaimPayload) => {
      // 1. Await the response
      const response = await approveClaim(payload);

      // 2. Check for error status (Axios usually puts status on the response object)
      // If the API returns a 403 but the promise resolved, catch it here:
      if (response?.status >= 400) {
        throw response; // This forces the code to jump to onError
      }

      return response;
    },
    onSuccess: () => {
      toast.success("Claim approved successfully");
      queryClient.invalidateQueries({ queryKey: ["claims"] });
    },
    onError: (error: any) => {
      // Now this will trigger correctly on 403
      const msg = error?.response?.data?.message || "Failed to approve claim";
      toast.error(msg);
    },
  });
}
