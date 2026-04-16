"use client";

import React, { useState, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { Image as ImageIcon, MoreHorizontal } from "lucide-react";
import Breadcrumbs from "@/components/Breadcrumbs/Breadcrumb";
import * as XLSX from "xlsx";
import { toast } from "sonner";

import { DataTable } from "../ui/table";
import { CustomizeColumnsModal } from "@/components/common/CustomizeColumn";

import { StatusBadge } from "@/components/common/StatusBadge";

import { PageHeader } from "@/components/common/PageHeader";
import {
  reburismentHref,
  reburismentSummaryHref,
  reburismentSummaryLabel,
  reimbursementLabel,
} from "@/utils/breadCrumbsConstant";
import { Column } from "@/types/tables";

import { useUser } from "@/hooks/useUser";
import { useClaimsByEmployee } from "@/hooks/useReburismentSummary";
import { MenuDropdown } from "../ui/ImportExportMenu/ImportExportMenu";
import { ExportIcon } from "../svg/svg";
import Filter from "@/components/common/Filter";
import { EmployeeTable } from "./components/EmployeeList";
import ExportAttendanceModal from "@/components/Attendance/ExportAttendanceModal";
import { getClaimsSummaryByEmployee } from "@/lib/api/ReburismentSummary.ts/reburismentSummaryApi";
import { formatDate } from "@/utils/helper";
import { Claim } from "@/types/ReburismentSummary";

export function DropdownHeaderIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="2"
        d="M19 9l-7 7-7-7"
      />
    </svg>
  );
}

// --- Types ---
interface SubExpense {
  type: string;
  amount: number;
  amount_per_site: number;
}

interface ReimbursementRecord {
  id: number;
  date: string;
  site_id: string;
  from: string;
  to: string;
  amount: number;
  sites: string[];
  status: string;
  sub_expenses?: SubExpense[];
  employee: string;
}

type SortField = keyof ReimbursementRecord;

const reimbursementSummaryExportFields = [
  "date",
  "employee_name",
  "employee_code",
  "claim_type",
  "from",
  "to",
  "total_amount",
  "status",
  "site",
  "amount_site",
  "expense_type",
  "expense_amount",
  "amount_per_site",
];

const ReimbursementSummary: React.FC = () => {
  const [showColumnModal, setShowColumnModal] = useState(false);
  const [filters, setFilters] = useState<any>({});
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);

  const [sortField, setSortField] = useState<SortField>("date");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(20);
  const [searchQuery, setSearchQuery] = useState("");

  const [selectedEmployeeId, setSelectedEmployeeId] = useState<
    number | string | null
  >(null);

  const router = useRouter();

  const handleExport = () => setIsExportModalOpen(true);

  const handleConfirmExport = async ({
    from_date,
    to_date,
    file_type,
  }: {
    from_date: string;
    to_date: string;
    file_type: "csv" | "xls";
  }) => {
    if (!selectedEmployeeId) {
      toast.error("No employee selected");
      return;
    }

    try {
      const response = await getClaimsSummaryByEmployee(selectedEmployeeId, {
        // page: 1,
        // page_size: 10000,
        date_filter: filters?.date_filter,
        from_date,
        to_date,
        is_export: true,
      });

      const records = response?.data?.records ?? [];

      if (!records.length) {
        toast.error("No data found");
        return;
      }

      const flattenedRows: any[] = [];

      records.forEach((record: Claim) => {
        const sites = record.sites ?? [];
        const expenses = record.expenses ?? [];
        // If no sites or no expenses, still export at least one row
        const sitesToUse = sites.length > 0 ? sites : [null];
        const expensesToUse = expenses.length > 0 ? expenses : [null];

        for (const site of sitesToUse) {
          for (const expense of expensesToUse) {
            flattenedRows.push({
              date: formatDate(record.date),
              employee_name: record.employee?.employee_name ?? "N/A",
              employee_code: (record as any)?.employee?.employee_code ?? "N/A",
              claim_type: (record as any)?.claim_type ?? "",
              from: record.travelling_from ?? "N/A",
              to: record.travelling_to ?? "N/A",
              total_amount: record.total_amount ?? 0,
              status: record.status ?? "N/A",
              site: site?.site_name ?? "N/A",
              amount_site: site?.amount_site ?? "",
              expense_type: expense?.expense_type ?? "N/A",
              expense_amount: expense?.claimed_amount ?? 0,
              amount_per_site: expense?.amount_per_site ?? 0,
            });
          }
        }
      });

      if (file_type === "csv") {
        const headers = reimbursementSummaryExportFields.join(",");
        const rows = flattenedRows.map((row) =>
          reimbursementSummaryExportFields
            .map((field) => `"${String(row[field] ?? "").replace(/"/g, '""')}"`)
            .join(","),
        );

        const csv = "\uFEFF" + [headers, ...rows].join("\n");
        const blob = new Blob([csv], {
          type: "text/csv;charset=utf-8;",
        });

        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `reimbursement_summary_${from_date}_to_${to_date}.csv`;
        a.click();
        URL.revokeObjectURL(url);
      }

      if (file_type === "xls") {
        const worksheet = XLSX.utils.json_to_sheet(flattenedRows, {
          header: reimbursementSummaryExportFields,
        });

        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "Reimbursement");
        XLSX.writeFile(
          workbook,
          `reimbursement_summary_${from_date}_to_${to_date}.xls`,
        );
      }

      toast.success(`Exported ${flattenedRows.length} rows`);
      setIsExportModalOpen(false);
    } catch (error) {
      console.error(error);
      toast.error("Export failed");
    }
  };

  // --- NEW: Column Selection State ---
  const [selectedColumns, setSelectedColumns] = useState<string[]>([
    "date",
    "site_id",
    "from",
    "to",
    "amount",
    "status",
  ]);
  const { data: userData, isLoading: isUserLoading } = useUser({
    is_all: true,
    isActive: 1,
  });

  const employeeList = useMemo(() => {
    if (!userData?.data?.employees) return [];

    return userData.data.employees.map((emp: any, index: number) => ({
      id: Number(emp.id ?? emp.employee_id ?? emp.employeeId ?? index + 1),
      employee: emp.name ?? emp.employee_name ?? emp.full_name ?? "",
      originalData: emp, // keep full object
    }));
  }, [userData]);

  const { data: claimsResponse, isLoading: isClaimsLoading } =
    useClaimsByEmployee(
      selectedEmployeeId!,
      {
        enabled: !!selectedEmployeeId,
      },
      {
        page: currentPage,
        page_size: itemsPerPage,

        date_filter: filters?.date_filter,
        from_date: filters?.from_date,
        to_date: filters?.to_date,
      },
    );

  useEffect(() => {
    if (!selectedEmployeeId && employeeList.length > 0) {
      setSelectedEmployeeId(employeeList[0].id);
    }
  }, [employeeList, selectedEmployeeId]);

  useEffect(() => {
    setCurrentPage(1);
  }, [selectedEmployeeId, itemsPerPage, filters]);

  const handleSort = (field: string) => {
    const key = field as SortField;
    if (sortField === key) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortField(key);
      setSortDirection("asc");
    }
  };

  const mappedRecords: ReimbursementRecord[] = useMemo(() => {
    if (!claimsResponse?.records) return [];

    return claimsResponse.records.map((claim) => ({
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
  }, [claimsResponse]);

  const sortedRecords = useMemo(() => {
    if (!sortField) return mappedRecords;
    return [...mappedRecords].sort((a, b) => {
      const aVal = a[sortField];
      const bVal = b[sortField];
      if (!aVal) return 1;
      if (!bVal) return -1;
      if (aVal < bVal) return sortDirection === "asc" ? -1 : 1;
      if (aVal > bVal) return sortDirection === "asc" ? 1 : -1;
      return 0;
    });
  }, [mappedRecords, sortField, sortDirection]);

  const filteredRecords = useMemo(() => {
    if (!searchQuery.trim()) return sortedRecords;
    const query = searchQuery.toLowerCase().trim();
    return sortedRecords.filter(
      (record) =>
        record.date.toLowerCase().includes(query) ||
        record.site_id.toLowerCase().includes(query) ||
        record.from.toLowerCase().includes(query) ||
        record.to.toLowerCase().includes(query) ||
        record.amount.toString().includes(query) ||
        record.status.toLowerCase().includes(query),
    );
  }, [sortedRecords, searchQuery]);

  const renderExpandedRow = (record: ReimbursementRecord) => {
    const sites = record.sites ?? [];
    const expenses = record.sub_expenses ?? [];

    if (sites.length === 0 && expenses.length === 0) return null;

    // 👇 render max rows so nothing is lost
    const rowCount = Math.max(sites.length, expenses.length);

    return (
      <>
        <tr className="bg-white animate-in fade-in slide-in-from-top-1 duration-200">
          <td colSpan={3} />
          <th className="py-2 px-2 text-sm font-semibold text-gray-500 text-left">
            Site No.
          </th>
          <th className="py-2 px-2 text-sm font-semibold text-gray-500 text-left">
            Expense Type
          </th>
          <th className="py-2 px-2 text-sm font-semibold text-gray-500 text-left">
            Amount
          </th>
          <th className="py-2 px-2 text-sm font-semibold text-gray-500 text-left">
            Amount Per Site
          </th>
          <th />
          <th />
        </tr>

        {Array.from({ length: rowCount }).map((_, idx) => {
          const site = sites[idx] ?? "";
          const expense = expenses[idx];

          return (
            <tr
              key={`${record.id}-row-${idx}`}
              className="bg-gray-50/30 hover:bg-gray-50"
            >
              <td colSpan={3} />

              {/* ✅ Site */}
              <td className="py-1 px-2 text-sm text-gray-500 font-medium">
                {site}
              </td>

              {/* ✅ Expense */}
              <td className="py-1 px-2 text-sm text-gray-700">
                {expense ? (
                  <div className="flex items-center  gap-2">
                    <div className="w-15">{expense.type}</div>
                    <div>
                      <ImageIcon size={14} className="text-blue-light-7" />
                    </div>
                  </div>
                ) : (
                  ""
                )}
              </td>

              <td className="py-1 px-2 text-sm text-gray-700 font-medium">
                {expense?.amount ?? ""}
              </td>

              <td className="py-1 px-2 text-sm text-gray-700 font-medium">
                {expense?.amount_per_site ?? ""}
              </td>

              <td />
            </tr>
          );
        })}
      </>
    );
  };

  const allColumnDefs = useMemo<Column<ReimbursementRecord>[]>(
    () => [
      {
        accessorKey: "date",
        header: "Date",
        sortable: true,
        className: "text-[#000000]",
        cell: (r) => r.date,
      },
      {
        accessorKey: "site_id",
        header: "Site ID",
        sortable: true,
        cell: (r, expanded) => {
          const hasMultipleSites = r.sites?.length > 1;

          return (
            <div className="flex items-center gap-1">
              <span>{r.site_id}</span>

              {hasMultipleSites && <span>...(+)</span>}
            </div>
          );
        },
      },
      {
        accessorKey: "from",
        header: "From",
        sortable: true,
        cell: (r) => r.from,
      },
      {
        accessorKey: "to",
        header: "To",
        sortable: true,
        cell: (r) => r.to,
      },
      {
        accessorKey: "amount",
        header: "Amount",
        sortable: true,
        cell: (r) => r.amount.toString(),
      },
      {
        accessorKey: "status",
        header: "Status",
        sortable: true,
        cell: (r) => <StatusBadge status={r.status} />,
      },
    ],
    [],
  );
  // Add this inside your ReimbursementSummary component, after the allColumnDefs

  const employeeColumns = useMemo<
    Column<{ id: number; employee: string; originalData: any }>[]
  >(
    () => [
      {
        accessorKey: "employee",
        header: "Employee Name",
        sortable: false,

        cell: (r) => (
          <div
            className={selectedEmployeeId === r.id ? "text-blue-light-7" : ""}
          >
            {r.employee}
          </div>
        ),
      },
    ],
    [selectedEmployeeId],
  );
  // --- 2. Generate Configs for Modal ---
  const columnConfigs = useMemo(() => {
    return allColumnDefs.map((col) => ({
      key: col.accessorKey as string,
      label: col.header as string,
    }));
  }, [allColumnDefs]);

  const columns = useMemo(() => {
    const visibleDataColumns = allColumnDefs
      .filter((col) => selectedColumns.includes(col.accessorKey as string))
      .sort(
        (a, b) =>
          selectedColumns.indexOf(a.accessorKey as string) -
          selectedColumns.indexOf(b.accessorKey as string),
      );

    return [...visibleDataColumns];
  }, [allColumnDefs, selectedColumns]);

  return (
    <div className=" bg-white dark:bg-gray-900 pb-1.5 font-inter ">
      <ExportAttendanceModal
        open={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
        onExport={handleConfirmExport}
      />
      <div className="flex justify-between items-center mb-1 mt-[-10px]">
        <div className="flex items-center space-x-2">
          <PageHeader
            title="Summary"
            dropdownItems={[
              {
                label: "Reimbursement List",
                onClick: () => router.push("/admin/reimbursement"),
              },
              {
                label: "Disbursement",
                onClick: () => router.push("/admin/reimbursement/disbursement"),
              },
            ]}
          />
        </div>
        <div className="flex items-center space-x-1">
          <Breadcrumbs
            items={[
              { label: reimbursementLabel, href: reburismentHref },
              { label: reburismentSummaryLabel, href: reburismentSummaryHref },
            ]}
          />
          <MenuDropdown
            trigger={<MoreHorizontal className="w-4 h-4 rotate-90" />}
            items={[
              {
                label: "Export",
                icon: <ExportIcon className="w-3.5 h-3.5 text-blue-600" />,
                onClick: handleExport,
              },
            ]}
          />
        </div>
      </div>
      <div className="flex items-center gap-4 mt-1">
        <Filter
          onFilterChange={(newFilters) => {
            setFilters(newFilters);
            setSearchQuery(newFilters.keyword || "");
          }}
          showKeyword={false}
          showAddFilter={false}
        />
      </div>

      <div className="flex gap-1  mt-3">
        <div className="w-60 flex flex-col overflow-hidden">
          <div className="flex-1 overflow-y-auto">
            <EmployeeTable
              data={employeeList}
              columns={employeeColumns}
              keyField="id"
              tableHeaderClassName="whitespace-nowrap"
              isLoading={isUserLoading}
              onRowClick={(item) => setSelectedEmployeeId(item.id)}
              rowClassName={(item) =>
                `cursor-pointer ${
                  selectedEmployeeId === item.id
                    ? "bg-blue-50 "
                    : "hover:bg-gray-50"
                }`
              }
            />
          </div>
        </div>

        <DataTable
          data={filteredRecords}
          columns={columns}
          isLoading={isClaimsLoading}
          keyField="id"
          sortColumn={sortField}
          sortDirection={sortDirection}
          onSort={handleSort}
          onCustomizeColumns={() => setShowColumnModal(true)}
          renderExpandedRow={renderExpandedRow}
          pagination={{
            currentPage: currentPage,
            totalCount: claimsResponse?.totalCount ?? 0,
            pageSize: itemsPerPage,
            totalPages: claimsResponse?.totalPages ?? 0,
            onPageChange: setCurrentPage,
            onPageSizeChange: (size) => {
              setItemsPerPage(size);
              setCurrentPage(1);
            },
          }}
        />
      </div>

      <CustomizeColumnsModal
        isOpen={showColumnModal}
        onClose={() => setShowColumnModal(false)}
        columns={columnConfigs}
        selectedColumns={selectedColumns}
        onSave={(newColumns) => setSelectedColumns(newColumns as string[])}
        title="Customize Columns"
      />
    </div>
  );
};

export default ReimbursementSummary;
