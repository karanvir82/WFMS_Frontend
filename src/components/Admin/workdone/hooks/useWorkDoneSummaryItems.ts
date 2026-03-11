import { useMemo } from "react";
import { SUMMARY_ITEMS } from "../constants/workdone.constant";
import { WorkAssignmentData } from "../types/workdone.types";

interface UseWorkDoneSummaryItemsArgs {
  data?: WorkAssignmentData;
}

export function useWorkDoneSummaryItems({ data }: UseWorkDoneSummaryItemsArgs) {
  const summaryData = useMemo(() => {
    if (!data) return undefined;

    return {
      total_wd_this_month: data.total_wd_this_month,
      wd_today: data.wd_today,
      active_resources: data.active_resources,
      active_site_today: data.active_site_today,
      total_cost: data.total_cost,
    };
  }, [data]);

  const summaryItems = useMemo(() => {
    if (!summaryData) return undefined;

    return SUMMARY_ITEMS.map((item, idx) => {
      const copy = { ...item } as any;

      if (idx === 0) {
        const value = summaryData.total_wd_this_month;
        if (typeof value === "object" && value !== null) {
          const completed = Number((value as any).completed_sites_work_done ?? 0);
          const submitted = Number((value as any).submitted_sites_work_done ?? 0);
          const total = completed + submitted;
          copy.count = `₹ ${Number(total).toLocaleString()}`;
          copy.breakdown = {
            completed: `₹ ${completed.toLocaleString()}`,
            submitted: `₹ ${submitted.toLocaleString()}`,
          };
        } else if (typeof value === "number") {
          copy.count = `₹ ${Number(value).toLocaleString()}`;
        }
      } else if (idx === 1) {
        const value = summaryData.wd_today;
        if (typeof value === "object" && value !== null) {
          const completed = Number((value as any).completed_sites_work_done ?? 0);
          const submitted = Number((value as any).submitted_sites_work_done ?? 0);
          const total = completed + submitted;
          copy.count = `₹ ${Number(total).toLocaleString()}`;
          copy.breakdown = {
            completed: `₹ ${completed.toLocaleString()}`,
            submitted: `₹ ${submitted.toLocaleString()}`,
          };
        } else if (typeof value === "number") {
          copy.count = `₹ ${Number(value).toLocaleString()}`;
        }
      } else if (idx === 2) {
        copy.count = summaryData.active_resources ?? 0;
      } else if (idx === 3) {
        copy.count = summaryData.active_site_today ?? 0;
      } else if (idx === 4) {
        const value = summaryData.total_cost;
        if (typeof value === "object" && value !== null) {
          const completed = Number((value as any).completed_sites_total_cost ?? 0);
          const submitted = Number((value as any).submitted_sites_total_cost ?? 0);
          const total = completed + submitted;
          copy.count = `₹ ${Number(total).toLocaleString()}`;
          copy.breakdown = {
            completed: `₹ ${completed.toLocaleString()}`,
            submitted: `₹ ${submitted.toLocaleString()}`,
          };
        } else if (typeof value === "number") {
          copy.count = `₹ ${Number(value).toLocaleString()}`;
        }
      }

      return copy;
    });
  }, [summaryData]);

  return { summaryData, summaryItems };
}
