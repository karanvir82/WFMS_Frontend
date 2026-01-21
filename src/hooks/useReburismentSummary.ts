import { getClaimsSummaryByEmployee } from "@/lib/api/ReburismentSummary.ts/reburismentSummaryApi";
import { Claim, ClaimsSummaryResponse } from "@/types/ReburismentSummary";
import { formatDate } from "@/utils/helper";
import { useQuery } from "@tanstack/react-query";



interface SubExpense {
  site_no: string;
  type: string;
  amount: number;
  amount_per_site: number;

}

interface ClaimUI {
  id: number | string;
  date: string;

  employee_id: number | string;   // ✅ ADD THIS
  employee_name: string;

  site_id: string;
  from: string;
  to: string;
  amount: number;
  status: string;
  sub_expenses: SubExpense[];
  original: Claim;
}


export function useClaimsByEmployee(
  employeeId: number | string,
  options?: { enabled?: boolean }
) {
  return useQuery({
    queryKey: ["claims", employeeId],
    queryFn: async (): Promise<ClaimUI[]> => {
      const response = await getClaimsSummaryByEmployee(employeeId);
      const records = response.data || [];

      return records.map((claim) => {
        const siteNames = claim.sites.map(s => s.site_name).join(", ");

        const sub_expenses: SubExpense[] = claim.expenses.map(expense => ({
          site_no: siteNames || "-",
          type: expense.expense_type,
          amount: expense.claimed_amount,
          amount_per_site: expense.amount_per_site,
     
        }));

        const displaySiteId =
          claim.sites.length > 0
            ? claim.sites[0].site_name +
              (claim.sites.length > 1 ? ` (+${claim.sites.length - 1})` : "")
            : "-";

        return {
          id: claim.claim_id,
          date: formatDate(claim.date),
            employee_id: claim.employee?.employee_id ?? "-",
          employee_name: claim.employee?.employee_name || "-",
          site_id: displaySiteId,
          from: claim.travelling_from || "-",
          to: claim.travelling_to || "-",
          amount: claim.total_amount,
        
          status: claim.status,
          sub_expenses,
          original: claim,
        };
      });
    },
    enabled: options?.enabled !== false,
  });
}

