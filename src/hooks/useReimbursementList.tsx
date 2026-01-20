import { useQuery } from "@tanstack/react-query";
import { getClaims } from "@/lib/api/reimbursement/reimbursementListApi";
import { ClaimParams } from "@/types/Reburisment";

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
      const data = response.data;

      // Map API response to UI Structure (ReimbursementRecord)
      const mappedRecords = data.records.map((claim) => {
        
        // Flatten nested sites -> expenses into a single sub_expenses array for the UI
        const subExpenses = claim.sites.flatMap((site) => 
          site.expenses.map((expense) => ({
            site_no: site.site_name, // Mapping site_name to "Site No." column
            type: expense.expense_type,
            amount: expense.claimed_amount,
            amount_per_site: expense.amount_per_site,
            // API doesn't have specific approved_amount per sub-expense in example, 
            // using amount_per_site or claimed_amount as placeholder
            approved_amount: expense.amount_per_site, 
          }))
        );

        // Determine Site ID for main row (Use first site or generic)
        const displaySiteId = claim.sites.length > 0 
            ? claim.sites[0].site_name + (claim.sites.length > 1 ? ` (+${claim.sites.length - 1})` : "")
            : "-";

        return {
          id: claim.id,
          date: formatDate(claim.date),
          employee_name: claim.employee.employee_name,
          site_id: displaySiteId, 
          from: claim.travelling_from || "-",
          to: claim.travelling_to || "-",
          amount: claim.total_amount,
          approved_amount: claim.total_amount, // Adjust if API provides distinct approved total
          status: claim.status,
          sub_expenses: subExpenses,
          // Keep original object for Modals if needed
          original: claim 
        };
      });

      return {
        records: mappedRecords,
        totalCount: data.total_count,
        page: data.page,
        pageSize: data.page_size,
        totalPages: data.total_pages,
      };
    },
    enabled: options?.enabled !== false,
  });
}