"use client";

import React, { useState, useMemo, useRef } from "react";
import { useRouter } from "next/navigation";
import { Image as ImageIcon, MoreHorizontal } from "lucide-react";
import Breadcrumbs from "@/components/Breadcrumbs/Breadcrumb";
import * as XLSX from "xlsx";
import { toast } from "sonner";
import CreateClaimForm from "./ReburismentForm";
import SlideInForm from "@/components/common/sideform";
import { DataTable } from "../ui/table";
import { CustomizeColumnsModal } from "@/components/common/CustomizeColumn";
import Filter from "@/components/common/Filter";
import { StatusBadge } from "@/components/common/StatusBadge";
import { ActionMenu } from "../ui/ActionMenu";
import { EditClaimModal } from "./components/ReimbursmentEditClaim";
import { ViewClaimModal } from "./components/ReimbursmentViewClaim";
import { PageHeader } from "@/components/common/PageHeader";
import {
  reburismentHref,
  reimbursementLabel,
} from "@/utils/breadCrumbsConstant";
import { Column } from "@/types/tables";
import { useClaims } from "@/hooks/useReimbursementList";

import { useAuthSession } from "@/hooks/useAuthSession";
import { Button } from "../ui/button";
import { usePermissions } from "@/hooks/usePermissions";
import { ExportIcon } from "../svg/svg";
import { MenuDropdown } from "../ui/ImportExportMenu/ImportExportMenu";
import { useClaimApprove } from "@/hooks/useReburismentWorkDetail";
import ExportAttendanceModal from "@/components/Attendance/ExportAttendanceModal";
import { getClaims } from "@/lib/api/reimbursement/reimbursementListApi";
import { formatDate } from "@/utils/helper";

interface SubExpense {
  expense_id: number;
  site_no: string;
  type: string;
  amount: number;
  amount_per_site: number;
  approved_amount: number | undefined;
}

interface ReimbursementRecord {
  id: number;
  date: string;
  employee_name: string;
  site_id: string;
  from: string;
  to: string;
  amount: number;
  approved_amount: number;
  status: string;
  sub_expenses?: SubExpense[];
  original?: any; // To store full API object for modals
}

type SortField = keyof ReimbursementRecord;

const reimbursementListExportFields = [
  "date",
  "employee_name",
  "employee_code",
  "from",
  "to",
  "total_amount",
  "status",
  "remarks",
  "claim_purpose",
  "claim_category",
  "claim_type",

  "site",
    "amount_site",
  "expense_type",
  "expense_amount",
  "amount_per_site",



    "final_approved_amount",
];

const ReimbursementList: React.FC = () => {
  const router = useRouter();
  const { userInfo } = useAuthSession();
  const { hasPermission } = usePermissions();
  // --- STATE ---
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(20);

  // Filtering & Sorting
  const [filters, setFilters] = useState<any>({});
  const [searchQuery, setSearchQuery] = useState("");

  const [sortField, setSortField] = useState<SortField | null>(null);
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");

  // UI States
  const [isSideFormOpen, setIsSideFormOpen] = useState(false);
  const [expenseType, setExpenseType] = useState<"LOCAL" | "OUTSTATION" | null>(
    null,
  );
  const [formKey, setFormKey] = useState(0);
  const [showColumnModal, setShowColumnModal] = useState(false);
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);

  // Modal States
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [modalPosition, setModalPosition] = useState<
    { top: number; right: number } | undefined
  >(undefined);
  const [selectedRecord, setSelectedRecord] = useState<any | null>(null);

  const role = userInfo.role || "";
  const isFinance = role === "Finance";
  const EDITABLE_STATUSES = ["Approved by OPS", "Approved by FINANCE"];

  const { mutate: approveClaim, isPending: isApproving } = useClaimApprove();
  const approvalInputRefs = useRef<Record<string, HTMLInputElement | null>>({});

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
    try {
      const response = await getClaims({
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

      records.forEach((record: any) => {
        const sites = record.sites ?? [];
        const expenses = record.expenses ?? [];
        // If no sites or no expenses, still export at least one row
        const sitesToUse = sites.length > 0 ? sites : [null];
        const expensesToUse = expenses.length > 0 ? expenses : [null];

        for (const site of sitesToUse) {
          for (const expense of expensesToUse) {
            const row: any = {
              date: formatDate(record.date),
              employee_name: record.employee?.employee_name ?? "N/A",
              employee_code: record.employee?.employee_code ?? "N/A",
              from: record.travelling_from ?? "N/A",
              to: record.travelling_to ?? "N/A",
              total_amount: record.total_amount ?? 0,
              status: record.status ?? "N/A",
              remarks: record.remarks ?? "",
              site: site?.site_name ?? "N/A",
              expense_type: expense?.expense_type ?? "N/A",
              expense_amount: expense?.claimed_amount ?? 0,
              amount_per_site: expense?.amount_per_site ?? 0,
              final_approved_amount: expense?.final_approved_amount ?? "",
              claim_purpose: record.claim_purpose ?? "",
              claim_category: record.claim_category ?? "",
              claim_type: record.claim_type ?? "",
          
              amount_site: site?.amount_site ?? "",
            };
            flattenedRows.push(row);
          }
        }
      });

      if (file_type === "csv") {
        const headers = reimbursementListExportFields.join(",");
        const rows = flattenedRows.map((row) =>
          reimbursementListExportFields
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
        a.download = `reimbursement_list_${from_date}_to_${to_date}.csv`;
        a.click();
        URL.revokeObjectURL(url);
      }

      if (file_type === "xls") {
        const worksheet = XLSX.utils.json_to_sheet(flattenedRows, {
          header: reimbursementListExportFields,
        });

        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "Reimbursement");
        XLSX.writeFile(
          workbook,
          `reimbursement_list_${from_date}_to_${to_date}.xls`,
        );
      }

      toast.success(`Exported ${flattenedRows.length} rows`);
      setIsExportModalOpen(false);
    } catch (error) {
      console.error(error);
      toast.error("Export failed");
    }
  };

  // Column Customization
  const [selectedColumns, setSelectedColumns] = useState<string[]>([
    "date",
    "employee_name",
    "site_id",
    "from",
    "to",
    "amount",
    "status",
  ]);

  // --- API HOOK INTEGRATION ---
  const {
    data: claimsData = {
      records: [],
      totalCount: 0,
      page: 1,
      totalPages: 0,
      pageSize: 10,
    },
    refetch,
    isLoading,
  } = useClaims({
    page: currentPage,
    page_size: itemsPerPage,

    date_filter: filters?.date_filter,
    from_date: filters?.from_date,
    to_date: filters?.to_date,
  });

  const records = claimsData?.records || [];
  const totalCount = claimsData?.totalCount || 0;
  const totalPages = claimsData?.totalPages || 0;

  // --- SORTING LOGIC ---
  const sortedRecords = useMemo(() => {
    if (!sortField) return records;
    return [...records].sort((a: any, b: any) => {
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
  }, [records, sortField, sortDirection]);

  // --- CLIENT SIDE FILTERING ---
  const filteredRecords = useMemo(() => {
    let data = sortedRecords;
    const isStatusSearch = ["Approved", "Submitted", "Rejected"].some((s) =>
      s.toLowerCase().includes(searchQuery.toLowerCase()),
    );

    if (searchQuery && !isStatusSearch) {
      const lowerQuery = searchQuery.toLowerCase();
      data = data.filter(
        (item: any) =>
          item.employee_name.toLowerCase().includes(lowerQuery) ||
          item.site_id.toLowerCase().includes(lowerQuery),
      );
    }
    return data;
  }, [sortedRecords, searchQuery]);

  const handleSort = (field: string) => {
    const key = field as SortField;
    if (sortField === key) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortField(key);
      setSortDirection("asc");
    }
  };

  const handleExpandedSubmit = (record: ReimbursementRecord) => {
    if (!record.sub_expenses) return;

    const expensesPayload = record.sub_expenses.map((sub) => {
      const inputRef =
        approvalInputRefs.current[`${record.id}_${sub.expense_id}`];

      const finalAmount = inputRef
        ? parseFloat(inputRef.value)
        : sub.approved_amount;

      return {
        expense_id: sub.expense_id,
        amount: isNaN(finalAmount ?? NaN) ? 0 : finalAmount ?? 0,
        remarks: "Approved via Quick Action",
      };
    });

    approveClaim({
      claims: [
        {
          claim_id: record.id,
          expenses: expensesPayload,
        },
      ],
    });
  };

  const renderExpandedRow = (record: ReimbursementRecord) => {
    if (!record.sub_expenses || record.sub_expenses.length === 0) return null;
    const isEditableStatus = EDITABLE_STATUSES.includes(record.status);

    // Get the full list of sites from the first sub-expense string
    const siteList = record.sub_expenses[0]?.site_no
      ? record.sub_expenses[0].site_no.split(",")
      : [];

    // We want to loop enough times to show ALL sites or ALL expenses, whichever is larger.
    const expenses = record.sub_expenses;
    const loopCount = Math.max(siteList.length, expenses.length);
    const loopArray = Array.from({ length: loopCount });

    return (
      <>
        <tr className="bg-white animate-in fade-in slide-in-from-top-1 duration-200">
          <td colSpan={3} className="p-0"></td>
          <th className="py-2 px-2 text-sm font-semibold text-gray-500 text-left align-top">
            Site No.
          </th>
          <th className="py-2 px-2 text-sm font-semibold text-gray-500 text-left align-top">
            Expense Type
          </th>
          <th className="py-2 px-2 text-sm font-semibold text-gray-500 text-left align-top">
            Amount
          </th>
          <th className="py-2 px-2 text-sm font-semibold text-gray-500 text-left align-top">
            Amount Per Site
          </th>

          {isFinance && (
            <th className="py-2 px-2 text-sm font-semibold text-gray-500 text-left align-top">
              Approve Amount
            </th>
          )}
          {isFinance && <th className="py-2 px-2"></th>}
        </tr>
        {loopArray.map((_, idx) => {
          // Get site name if available for this index
          const siteForThisRow = siteList[idx] ? siteList[idx].trim() : "";
          // Get expense object if available for this index
          const sub = expenses[idx];

          return (
            <tr
              key={`${record.id}-sub-${idx}`}
              className="bg-gray-50/30 hover:bg-gray-50 border-none"
            >
              <td colSpan={3} className="p-0"></td>
              <td className="py-1 px-2 text-sm text-gray-500 font-medium align-top">
                {siteForThisRow}
              </td>
              <td className="py-1 px-2 text-sm text-gray-700 align-top">
                {sub && (
                  <div className="flex items-center  gap-2">
                    <div className="w-15">{sub.type}</div>
                    <div>
                      <ImageIcon size={14} className="text-blue-light-7" />
                    </div>
                  </div>
                )}
              </td>
              <td className="py-1 px-2 text-sm text-gray-700 font-medium align-top">
                {sub ? sub.amount : ""}
              </td>
              <td className="py-1 px-2 text-sm text-gray-700 font-medium align-top">
                {sub ? sub.amount_per_site : ""}
              </td>
              {isFinance && (
                <td className="py-1 px-2 align-top">
                  {sub && isEditableStatus && !sub.approved_amount ? (
                    <input
                      type="number"
                      defaultValue={sub.approved_amount}
                      ref={(el) => {
                        approvalInputRefs.current[
                          `${record.id}_${sub.expense_id}`
                        ] = el;
                      }}
                      className="w-20 border-b border-gray-300 text-blue-600 font-medium text-sm focus:outline-none focus:border-blue-600 bg-transparent pb-0.5"
                    />
                  ) : sub ? (
                    <span className="text-gray-700 font-medium text-sm">
                      {sub.approved_amount ?? "-"}
                    </span>
                  ) : null}
                </td>
              )}
              {isFinance && (
                <td className="py-1 px-2 align-top">
                  {idx === 0 && isEditableStatus && sub && (
                    <Button
                      variant="secondary"
                      onClick={() => handleExpandedSubmit(record)}
                      disabled={
                        isApproving ||
                        (record.sub_expenses?.some(
                          (sub) => sub.approved_amount,
                        ) ??
                          false)
                      }
                      className="disabled:opacity-50 text-xs font-bold px-3 py-1 rounded shadow-sm transition-colors"
                    >
                      {isApproving ? "..." : "SUBMIT"}
                    </Button>
                  )}
                </td>
              )}
            </tr>
          );
        })}
      </>
    );
  };

  const handleClose = () => {
    setExpenseType(null);
    setFormKey((prev) => prev + 1);
    setIsSideFormOpen(false);
  };

  const handleView = (
    record: ReimbursementRecord,
    event: React.MouseEvent<Element, MouseEvent>,
  ) => {
    const rect = event.currentTarget.getBoundingClientRect();
    setModalPosition({
      top: rect.bottom - 20,
      right: window.innerWidth - rect.right,
    });
    setSelectedRecord(record.original || record);
    setIsViewModalOpen(true);
  };

  const handleEdit = (record: ReimbursementRecord) => {
    setSelectedRecord(record.original || record);
    setIsEditModalOpen(true);
  };

  // --- COLUMNS DEFINITION ---
  const allColumnDefs = useMemo<Column<ReimbursementRecord>[]>(
    () => [
      {
        accessorKey: "date",
        header: "Date",
        sortable: true,
        className: "text-[#000000]",
      },
      {
        accessorKey: "employee_name",
        header: "Employee Name",
        sortable: true,
      },
      {
        accessorKey: "site_id",
        header: "Site ID",
        sortable: true,
        cell: (row, isExpanded, onToggle) => {
          const cleanSiteName = row.site_id
            ? row.site_id.split("(")[0].split(",")[0].trim()
            : "";

          const subExpenseSites = row.sub_expenses?.[0]?.site_no || "";
          const originalSites = row.original?.sites;

          const hasMultipleSites =
            (originalSites &&
              Array.isArray(originalSites) &&
              originalSites.length > 1) ||
            subExpenseSites.includes(",") ||
            (row.site_id && row.site_id.includes(","));

          return (
            <span style={{ display: "flex", alignItems: "center", gap: "4px" }}>
              <span>{cleanSiteName}</span>
              {hasMultipleSites && (
                <span
                  style={{
                    cursor: "pointer",
                    fontWeight: "normal",
                    fontSize: "14px",
                  }}
                >
                  ...(+)
                </span>
              )}
            </span>
          );
        },
      },
      {
        accessorKey: "from",
        header: "From",
        sortable: true,
      },
      {
        accessorKey: "to",
        header: "To",
        sortable: true,
      },
      {
        accessorKey: "amount",
        header: "Amount",
        sortable: true,
      },
      {
        accessorKey: "status",
        header: "Claim Status",
        sortable: true,
        cell: (r) => <StatusBadge status={r.status} />,
      },
    ],
    [searchQuery],
  );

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

    const actionColumn: Column<ReimbursementRecord> = {
      accessorKey: "id",
      header: "Action",
      sortable: false,
      cell: (record) => {
        const status = record.status?.toLowerCase() || "";

        // You mentioned "Accepted by Finance" works for submit, so let's include both terms
        const isEditableStatus =
          status.includes("approved by ops") ||
          status.includes("approved by finance") ||
          status.includes("accepted by finance"); // Added this based on your comment

        const canEditRow = isFinance && isEditableStatus;

        return (
          <ActionMenu
            onView={(e) => handleView(record, e)}
            onEdit={() => handleEdit(record)}
            canEdit={canEditRow} // <--- Passing the prop named 'canEdit'
          />
        );
      },
    };

    return [...visibleDataColumns, actionColumn];
  }, [allColumnDefs, selectedColumns, isFinance]);

  const handleRowClick = (record: ReimbursementRecord) => {
    const original = record.original;

    const employeeId = original.employee?.employee_id;
    const siteId = original.sites?.[0]?.site_id; // FIRST site only
    const date = original.date;

    if (!employeeId || !siteId || !date) return;

    // Format date (yyyy-mm-dd)
    const formattedDate = date.includes("T") ? date.split("T")[0] : date;

    const queryParams = new URLSearchParams({
      date: formattedDate,
      site_id: siteId.toString(),
      tab: "Reimbursement",
    });

    router.push(`/admin/attendance/${employeeId}?${queryParams.toString()}`);
  };

  const canCreateClaim = hasPermission("Reimbursement", "create");

  return (
    <div className="font-inter bg-white dark:bg-gray-900 pb-1.5 ">
      <ExportAttendanceModal
        open={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
        onExport={handleConfirmExport}
      />
      <div className="flex justify-between items-center mb-1 mt-[-10px]">
        <div className="flex items-center space-x-2">
          <PageHeader
            title="Reimbursement List"
            dropdownItems={[
              {
                label: "Summary",
                onClick: () => router.push("/admin/reimbursement/summary"),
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
            items={[{ label: reimbursementLabel, href: reburismentHref }]}
          />
          <button
            onClick={() => setIsSideFormOpen(true)}
            className="px-2 py-0.5 gap-1 bg-[#F7AC25] hover:bg-[#E8993F] border border-[#F7AC25] text-white font-medium rounded-[3px] flex items-center text-sm transition-colors"
            disabled={!canCreateClaim}
          >
            <span>Add New Claim</span>
            <span className="bg-white text-[8px] text-[#F7AC25] w-2.5 h-2.5 flex items-center justify-center rounded">
              +
            </span>
          </button>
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

      <div className="flex items-center gap-4 mb-2">
        <Filter
          onFilterChange={(newFilters) => {
            setFilters(newFilters);
            setSearchQuery(newFilters.keyword || "");
          }}
          showKeyword={false}
          showAddFilter={false}
        />
      </div>

      <DataTable
        data={filteredRecords}
        columns={columns}
        keyField="id"
        isLoading={isLoading}
        sortColumn={sortField as string}
        sortDirection={sortDirection}
        onSort={handleSort}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onCustomizeColumns={() => setShowColumnModal(true)}
        renderExpandedRow={renderExpandedRow}
        onRowClick={handleRowClick}
        pagination={{
          currentPage: currentPage,
          totalCount: totalCount,
          pageSize: itemsPerPage,
          totalPages: totalPages,
          onPageChange: setCurrentPage,
          onPageSizeChange: (size) => {
            setItemsPerPage(size);
            setCurrentPage(1);
          },
        }}
      />

      {/* --- MODALS --- */}
      <SlideInForm
        open={isSideFormOpen}
        onClose={handleClose}
        title={
          expenseType === "LOCAL"
            ? "Create Claim > Local"
            : expenseType === "OUTSTATION"
              ? "Create Claim > Outstation"
              : "Create Claim"
        }
        onSubmit={() => {
          handleClose();
        }}
        onTitleClick={() => setExpenseType(null)}
        hideFooter
      >
        <CreateClaimForm
          key={formKey}
          expenseType={expenseType}
          setExpenseType={setExpenseType}
          onCancel={handleClose}
          onSubmit={() => {
            // Placeholder submit handler: close sideform after submit

            handleClose();
          }}
        />
      </SlideInForm>

      <CustomizeColumnsModal
        isOpen={showColumnModal}
        onClose={() => setShowColumnModal(false)}
        columns={columnConfigs}
        selectedColumns={selectedColumns}
        onSave={(newColumns) => setSelectedColumns(newColumns as string[])}
        title="Customize Columns"
      />

      <EditClaimModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        data={selectedRecord}
      />

      <ViewClaimModal
        isOpen={isViewModalOpen}
        onClose={() => setIsViewModalOpen(false)}
        data={selectedRecord}
        position={modalPosition}
      />
    </div>
  );
};

export default ReimbursementList;
