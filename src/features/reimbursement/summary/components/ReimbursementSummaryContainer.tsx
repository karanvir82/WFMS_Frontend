"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";

import Filter from "@/components/common/Filter";
import { StatusBadge } from "@/components/common/StatusBadge";
import type { Column } from "@/types/tables";
import { EmployeeTable } from "@/components/Admin/Reimbursement/components/EmployeeList";
import SummaryExpandedRow from "@/features/reimbursement/summary/components/SummaryExpandedRow";
import SummaryHeader from "@/features/reimbursement/summary/components/SummaryHeader";
import SummaryModals from "@/features/reimbursement/summary/components/SummaryModals";
import SummaryTable from "@/features/reimbursement/summary/components/SummaryTable";
import { DEFAULT_SELECTED_COLUMNS } from "@/features/reimbursement/summary/constants/summary.constants";
import { useSummaryData } from "@/features/reimbursement/summary/hooks/useSummaryData";
import type {
  EmployeeListItem,
  ReimbursementSummaryContainerProps,
  SortField,
  SummaryRecord,
} from "@/features/reimbursement/summary/types/summary.types";
import { hasMultipleSites } from "@/features/reimbursement/summary/utils/summary.helpers";

const ReimbursementSummaryContainer: React.FC<
  ReimbursementSummaryContainerProps
> = () => {
  const router = useRouter();
  const [selectedColumns, setSelectedColumns] = useState<string[]>(
    DEFAULT_SELECTED_COLUMNS
  );
  const [showColumnModal, setShowColumnModal] = useState(false);

  const {
    employeeList,
    isUserLoading,
    selectedEmployeeId,
    setSelectedEmployeeId,
    sortField,
    sortDirection,
    setSortField,
    setSortDirection,
    currentPage,
    itemsPerPage,
    setCurrentPage,
    setItemsPerPage,
    setFilters,
    searchQuery,
    setSearchQuery,
    records,
    totalCount,
    totalPages,
    isClaimsLoading,
  } = useSummaryData();

  const allColumnDefs = useMemo<Column<SummaryRecord>[]>(
    () => [
      {
        accessorKey: "date",
        header: "Date",
        sortable: true,
        className: "text-[#000000]",
        cell: (record) => record.date,
      },
      {
        accessorKey: "site_id",
        header: "Site ID",
        sortable: true,
        cell: (record) => {
          const isMultiSite = hasMultipleSites(record.sites);

          return (
            <div className="flex items-center gap-1">
              <span>{record.site_id}</span>
              {isMultiSite && <span>...(+)</span>}
            </div>
          );
        },
      },
      {
        accessorKey: "from",
        header: "From",
        sortable: true,
        cell: (record) => record.from,
      },
      {
        accessorKey: "to",
        header: "To",
        sortable: true,
        cell: (record) => record.to,
      },
      {
        accessorKey: "amount",
        header: "Amount",
        sortable: true,
        cell: (record) => record.amount.toString(),
      },
      {
        accessorKey: "status",
        header: "Status",
        sortable: true,
        cell: (record) => <StatusBadge status={record.status} />,
      },
    ],
    []
  );

  const employeeColumns = useMemo<Column<EmployeeListItem>[]>(
    () => [
      {
        accessorKey: "employee",
        header: "Employee Name",
        sortable: false,
        cell: (record) => (
          <div
            className={
              selectedEmployeeId === record.id ? "text-blue-light-7" : ""
            }
          >
            {record.employee}
          </div>
        ),
      },
    ],
    [selectedEmployeeId]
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
          selectedColumns.indexOf(b.accessorKey as string)
      );

    return [...visibleDataColumns];
  }, [allColumnDefs, selectedColumns]);

  const handleSort = (field: string) => {
    const key = field as SortField;
    if (sortField === key) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortField(key);
      setSortDirection("asc");
    }
  };

  return (
    <div className="bg-white dark:bg-gray-900 pb-1.5 font-inter">
      <SummaryHeader
        onOpenReimbursement={() => router.push("/admin/reimbursement")}
        onOpenDisbursement={() =>
          router.push("/admin/reimbursement/disbursement")
        }
      />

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

      <div className="flex gap-1 mt-3">
        <div className="w-60 flex flex-col overflow-hidden">
          <div className="flex-1 overflow-y-auto">
            <EmployeeTable
              data={employeeList}
              columns={employeeColumns}
              keyField="id"
              isLoading={isUserLoading}
              onRowClick={(item) => setSelectedEmployeeId(item.id)}
              rowClassName={(item) =>
                `cursor-pointer ${
                  selectedEmployeeId === item.id
                    ? "bg-blue-50"
                    : "hover:bg-gray-50"
                }`
              }
            />
          </div>
        </div>

        <SummaryTable
          data={records}
          columns={columns}
          isLoading={isClaimsLoading}
          sortField={sortField}
          sortDirection={sortDirection}
          onSort={handleSort}
          onCustomizeColumns={() => setShowColumnModal(true)}
          renderExpandedRow={(record) => <SummaryExpandedRow record={record} />}
          pagination={{
            currentPage,
            totalCount,
            pageSize: itemsPerPage,
            totalPages,
            onPageChange: setCurrentPage,
            onPageSizeChange: setItemsPerPage,
          }}
        />
      </div>

      <SummaryModals
        isColumnModalOpen={showColumnModal}
        onCloseColumnModal={() => setShowColumnModal(false)}
        columns={columnConfigs}
        selectedColumns={selectedColumns}
        onSaveColumns={(newColumns) => setSelectedColumns(newColumns)}
      />
    </div>
  );
};

export default ReimbursementSummaryContainer;
