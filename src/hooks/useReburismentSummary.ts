import { useQuery } from "@tanstack/react-query";
import { getClaimsSummaryByEmployee } from "@/lib/api/ReburismentSummary.ts/reburismentSummaryApi";
import { Claim, ClaimsSummaryResponse } from "@/types/ReburismentSummary";
import { formatDate } from "@/utils/helper";

/* ------------------ UI Types ------------------ */

interface SubExpense {
  site_no: string;
  type: string;
  amount: number;
  amount_per_site: number;
}

interface ClaimUI {
  id: number | string;
  date: string;

  employee_id: number | string;
  employee_name: string;

  site_id: string;
  from: string;
  to: string;
  amount: number;
  status: string;

  sub_expenses: SubExpense[];
  original: Claim;
}

interface ClaimsUIResponse {
  records: ClaimUI[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

/* ------------------ Hook ------------------ */

export function useClaimsByEmployee(
  employeeId: number | string,
  page: number,
  pageSize?: number,
  options?: { enabled?: boolean }
) {
  return useQuery({
    // 🔥 page & pageSize MUST be part of queryKey
    queryKey: ["claims", employeeId, page, pageSize],

    queryFn: async (): Promise<ClaimsUIResponse> => {
      const response: ClaimsSummaryResponse =
        await getClaimsSummaryByEmployee(employeeId, page, pageSize);

      const records = response.data.records ?? [];

      const mappedRecords: ClaimUI[] = records.map((claim) => {
        const siteNames = claim.sites.map(s => s.site_name).join(", ");

        return {
          id: claim.claim_id,
          date: formatDate(claim.date),

          employee_id: claim.employee.employee_id,
          employee_name: claim.employee.employee_name,

          site_id:
            claim.sites.length > 0
              ? claim.sites[0].site_name +
                (claim.sites.length > 1
                  ? ` (+${claim.sites.length - 1})`
                  : "")
              : "-",

          from: claim.travelling_from || "-",
          to: claim.travelling_to || "-",
          amount: claim.total_amount,
          status: claim.status,

          sub_expenses: claim.expenses.map(exp => ({
            site_no: siteNames || "-",
            type: exp.expense_type,
            amount: exp.claimed_amount,
            amount_per_site: exp.amount_per_site,
          })),

          original: claim,
        };
      });

      return {
        records: mappedRecords,
        totalCount: response.data.total_count,
        page: response.data.page,
        pageSize: response.data.page_size,
        totalPages: response.data.total_pages,
      };
    },

   

    enabled: options?.enabled !== false && !!employeeId,
  });
}
