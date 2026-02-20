import type {
  SummaryClaimItem,
  SummaryRecord,
  SummarySubExpense,
  SortDirection,
  SortField,
} from "../types/summary.types";

export const mapClaimsToSummaryRecords = (
  records?: SummaryClaimItem[]
): SummaryRecord[] => {
  if (!records) return [];

  return records.map((claim) => ({
    id: Number(claim.id),
    date: claim.date,
    site_id: claim.site_id,
    from: claim.from,
    to: claim.to,
    amount: claim.amount,
    status: claim.status,
    sites: claim.sites,
    sub_expenses: claim.sub_expenses,
    employee: claim.employee_name,
  }));
};

export const sortSummaryRecords = (
  records: SummaryRecord[],
  sortField: SortField,
  sortDirection: SortDirection
) => {
  return [...records].sort((a, b) => {
    const aVal = a[sortField];
    const bVal = b[sortField];

    if (!aVal) return 1;
    if (!bVal) return -1;
    if (aVal < bVal) return sortDirection === "asc" ? -1 : 1;
    if (aVal > bVal) return sortDirection === "asc" ? 1 : -1;
    return 0;
  });
};

export const filterSummaryRecords = (
  records: SummaryRecord[],
  query: string
) => {
  if (!query.trim()) return records;

  const normalized = query.toLowerCase().trim();
  return records.filter(
    (record) =>
      record.date.toLowerCase().includes(normalized) ||
      record.site_id.toLowerCase().includes(normalized) ||
      record.from.toLowerCase().includes(normalized) ||
      record.to.toLowerCase().includes(normalized) ||
      record.amount.toString().includes(normalized) ||
      record.status.toLowerCase().includes(normalized)
  );
};

export const getExpandedRowData = (
  sites: string[],
  expenses: SummarySubExpense[]
) => {
  const rowCount = Math.max(sites.length, expenses.length);
  return { rowCount };
};

export const hasMultipleSites = (sites?: string[]) => {
  return (sites?.length || 0) > 1;
};
