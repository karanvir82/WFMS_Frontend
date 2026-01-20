import { useQuery } from "@tanstack/react-query";
import { getClaims } from "@/lib/api/reimbursement/reimbursementListApi";
import { ClaimParams, ReimbursementRecord } from "@/types/Reburisment";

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
      
      // Access the inner data object from the new response structure
      const apiData = response.data; 
      const records = apiData.records || [];

      // Map API response to UI Structure
      const mappedRecords = records.map((claim: ReimbursementRecord) => {
        
        // 1. Get String of all Site Names for display
        const siteNames = claim.sites.map(s => s.site_name).join(", ");
        
        // 2. Map Expenses to UI "SubExpense" format
        // Note: New API separates expenses and sites. We map expenses directly here.
        const subExpenses = claim.expenses.map((expense) => ({
          site_no: siteNames || "-", // Show the site name(s) this expense belongs to
          type: expense.expense_type,
          amount: expense.claimed_amount,
          amount_per_site: expense.amount_per_site,
          // API doesn't have explicit 'approved_amount' per expense item yet, defaulting to claimed
          approved_amount: expense.claimed_amount, 
        }));

        // 3. Determine Display Site ID (First site or count)
        const displaySiteId = claim.sites.length > 0 
            ? claim.sites[0].site_name + (claim.sites.length > 1 ? ` (+${claim.sites.length - 1})` : "")
            : "-";

        return {
          id: claim.id,
          date: formatDate(claim.date),
          employee_name: claim.employee?.employee_name || "-", // Handle nested employee object
          site_id: displaySiteId, 
          from: claim.travelling_from || "-",
          to: claim.travelling_to || "-",
          amount: claim.total_amount,
          approved_amount: claim.total_amount, 
          status: claim.status,
          sub_expenses: subExpenses,
          original: claim // Store full object for Modals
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
  });
}