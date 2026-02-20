import type {
  ApiClaimResponse,
  ApiReimbursementRecord,
  ReimbursementRecord,
  SortDirection,
  SortField,
} from "../types/reimbursement.types";
import { ACTION_EDITABLE_STATUS_TERMS, STATUS_SEARCH_TERMS } from "../constants/reimbursement.constants";

export const formatDate = (dateString: string) => {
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
  } catch {
    return dateString;
  }
};

export const mapClaimsResponse = (apiData?: ApiClaimResponse["data"]) => {
  const records = apiData?.records || [];

  const mappedRecords = records.map((claim: ApiReimbursementRecord) => {
    const siteNames = claim.sites?.map((site) => site.site_name).join(", ") || "";

    const subExpenses = (claim.expenses || []).map((expense) => ({
      expense_id: expense.expense_id,
      site_no: siteNames || "-",
      type: expense.expense_type,
      amount: expense.claimed_amount,
      amount_per_site: expense.amount_per_site,
      approved_amount: expense.final_approved_amount,
    }));

    const displaySiteId =
      claim.sites?.length > 0
        ?
          `${claim.sites[0].site_name}${
            claim.sites.length > 1 ? ` (+${claim.sites.length - 1})` : ""
          }`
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
      original: claim,
    };
  });

  return {
    records: mappedRecords,
    totalCount: apiData?.total_count || 0,
    page: apiData?.page || 1,
    pageSize: apiData?.page_size || 10,
    totalPages: apiData?.total_pages || 0,
  };
};

export const sortRecords = (
  records: ReimbursementRecord[],
  sortField: SortField | null,
  sortDirection: SortDirection
) => {
  if (!sortField) return records;

  return [...records].sort((a, b) => {
    const aVal = a[sortField];
    const bVal = b[sortField];
    if (aVal == null) return 1;
    if (bVal == null) return -1;

    if (typeof aVal === "number" && typeof bVal === "number") {
      return sortDirection === "asc" ? aVal - bVal : bVal - aVal;
    }
    return sortDirection === "asc"
      ? String(aVal).localeCompare(String(bVal))
      : String(bVal).localeCompare(String(aVal));
  });
};

export const filterRecords = (
  records: ReimbursementRecord[],
  searchQuery: string
) => {
  if (!searchQuery) return records;

  const isStatusSearch = STATUS_SEARCH_TERMS.some((term) =>
    term.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (isStatusSearch) return records;

  const lowerQuery = searchQuery.toLowerCase();
  return records.filter(
    (item) =>
      item.employee_name.toLowerCase().includes(lowerQuery) ||
      item.site_id.toLowerCase().includes(lowerQuery)
  );
};

export const getSiteDisplayData = (record: ReimbursementRecord) => {
  const cleanSiteName = record.site_id
    ? record.site_id.split("(")[0].split(",")[0].trim()
    : "";

  const subExpenseSites = record.sub_expenses?.[0]?.site_no || "";
  const originalSites = record.original?.sites;

  const hasMultipleSites =
    (originalSites && Array.isArray(originalSites) && originalSites.length > 1) ||
    subExpenseSites.includes(",") ||
    record.site_id.includes(",");

  return { cleanSiteName, hasMultipleSites };
};

export const getExpandedRowData = (record: ReimbursementRecord) => {
  const siteList = record.sub_expenses?.[0]?.site_no
    ? record.sub_expenses[0].site_no.split(",")
    : [];

  const expenses = record.sub_expenses || [];
  const loopCount = Math.max(siteList.length, expenses.length);

  return {
    siteList,
    expenses,
    loopArray: Array.from({ length: loopCount }),
  };
};

export const isActionEditableStatus = (status: string) => {
  const normalized = status.toLowerCase();
  return ACTION_EDITABLE_STATUS_TERMS.some((term) => normalized.includes(term));
};
