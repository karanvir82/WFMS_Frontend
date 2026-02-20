import type { ExportField } from "@/shared/export/types/export.types";
import type {
  DisbursementApiRecord,
  DisbursementExportOptions,
  DisbursementRecord,
  SortDirection,
  SortField,
} from "../types/disbursement.types";

export const formatDateTime = (isoString: string) => {
  if (!isoString) return "-";
  try {
    const date = new Date(isoString);
    return new Intl.DateTimeFormat("en-GB", {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    }).format(date);
  } catch {
    return isoString;
  }
};

export const mapDisbursementRecords = (
  apiRecords: DisbursementApiRecord[]
): DisbursementRecord[] => {
  return apiRecords.map((item) => ({
    id: item.id,
    employee_name: item.employee?.employee_name || "-",
    reported_manager: item.reporting_manager?.name || "-",
    circle: item.circle?.name || "-",
    total_amount: item.total_amount,
    paid_so_far: item.amount_disbursed,
    remarks: item.remarks,
    payment_history: item.payment_history || [],
    original: item,
  }));
};

export const buildDisbursementPayload = (
  apiData: {
    records: DisbursementApiRecord[];
    total_records: number;
    page: number;
    page_size: number;
  }
) => {
  const records = mapDisbursementRecords(apiData.records);
  return {
    records,
    totalCount: apiData.total_records,
    page: apiData.page,
    pageSize: apiData.page_size,
    totalPages: Math.ceil(apiData.total_records / apiData.page_size),
  };
};

export const filterRecords = (records: DisbursementRecord[], query: string) => {
  if (!query) return records;
  const lowerQ = query.toLowerCase();
  return records.filter(
    (record) =>
      record.employee_name.toLowerCase().includes(lowerQ) ||
      record.reported_manager.toLowerCase().includes(lowerQ) ||
      record.circle.toLowerCase().includes(lowerQ)
  );
};

export const sortRecords = (
  records: DisbursementRecord[],
  sortField: SortField,
  sortDirection: SortDirection
) => {
  return [...records].sort((a, b) => {
    const aVal = a[sortField];
    const bVal = b[sortField];

    if (aVal === undefined || aVal === null) return 1;
    if (bVal === undefined || bVal === null) return -1;

    if (aVal < bVal) return sortDirection === "asc" ? -1 : 1;
    if (aVal > bVal) return sortDirection === "asc" ? 1 : -1;
    return 0;
  });
};

export const getDisbursementExportFields = ():
  ExportField<DisbursementApiRecord>[] => [
    {
      key: "claim_unique_id",
      label: "Claim Unique Id",
      get: (record) => record.claim_unique_id ?? "N/A",
    },
    {
      key: "employee_email",
      label: "Employee Email",
      get: (record) => record.employee?.employee_email || "N/A",
    },
    {
      key: "circle",
      label: "Circle",
      get: (record) => record.circle?.code || "N/A",
    },
    {
      key: "total_amount",
      label: "Total Amount",
      get: (record) => {
        const amount = record.total_amount || 0;
        return amount > 0 ? `${amount}` : "0";
      },
    },
    {
      key: "pending_amount",
      label: "Pending Amount",
      get: (record) => {
        const total = record.total_amount || 0;
        const paid = record.amount_disbursed || 0;
        const pending = total - paid;
        return pending > 0 ? pending : 0;
      },
    },
    {
      key: "pay",
      label: "Pay",
      get: () => "0",
    },
    {
      key: "remarks",
      label: "Remarks",
      get: (record) => record.remarks ?? "N/A",
    },
  ];

export const exportDisbursementRecords = ({
  records,
  fileType,
  fileNameBase,
}: DisbursementExportOptions) => {
  const exportFields = getDisbursementExportFields();

  if (fileType === "csv") {
    const headers = exportFields.map((field) => field.label);
    const rows = records.map((record) =>
      exportFields
        .map((field) => {
          let value = field.get(record);
          if (value === undefined || value === null || value === "") {
            value = "N/A";
          }
          return `"${String(value).replace(/"/g, '""')}"`;
        })
        .join(",")
    );

    const csv = "\uFEFF" + [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });

    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `${fileNameBase}.csv`;
    anchor.click();
    URL.revokeObjectURL(url);
    return;
  }

  let table = "<table><tr>";
  exportFields.forEach((field) => (table += `<th>${field.label}</th>`));
  table += "</tr>";

  records.forEach((record) => {
    table += "<tr>";
    exportFields.forEach((field) => {
      let value = field.get(record);
      if (value === undefined || value === null || value === "") {
        value = "N/A";
      }
      table += `<td>${value}</td>`;
    });
    table += "</tr>";
  });
  table += "</table>";

  const blob = new Blob([table], { type: "application/vnd.ms-excel" });
  const anchor = document.createElement("a");
  anchor.href = URL.createObjectURL(blob);
  anchor.download = `${fileNameBase}.xls`;
  anchor.click();
};
