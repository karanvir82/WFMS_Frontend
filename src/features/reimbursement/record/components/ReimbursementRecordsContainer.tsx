"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";

import { StatusBadge } from "@/components/common/StatusBadge";
import { ActionMenu } from "@/components/Admin/ui/ActionMenu";
import Filter from "@/components/common/Filter";
import type { Column } from "@/types/tables";

import ReimbursementExpandedRow from "@/features/reimbursement/record/components/ReimbursementExpandedRow";
import ReimbursementHeader from "@/features/reimbursement/record/components/ReimbursementHeader";
import ReimbursementModals from "@/features/reimbursement/record/components/ReimbursementModals";
import ReimbursementTable from "@/features/reimbursement/record/components/ReimbursementTable";
import {
  DEFAULT_SELECTED_COLUMNS,
  EDITABLE_STATUSES,
} from "@/features/reimbursement/record/constants/reimbursement.constants";
import { useReimbursementActions } from "@/features/reimbursement/record/hooks/useReimbursementActions";
import { useReimbursementData } from "@/features/reimbursement/record/hooks/useReimbursementData";
import type {
  ReimbursementAccessProps,
  ReimbursementRecord,
  SortField,
} from "@/features/reimbursement/record/types/reimbursement.types";
import {
  getSiteDisplayData,
  isActionEditableStatus,
} from "@/features/reimbursement/record/utils/reimbursement.helpers";

interface ReimbursementRecordsContainerProps {
  accessProps: ReimbursementAccessProps;
}

const ReimbursementRecordsContainer: React.FC<
  ReimbursementRecordsContainerProps
> = ({ accessProps }) => {
  const router = useRouter();
  const { role, canCreate } = accessProps;

  const isFinance = role === "Finance";

  const {
    filteredRecords,
    isLoading,
    currentPage,
    itemsPerPage,
    totalCount,
    totalPages,
    setCurrentPage,
    setItemsPerPage,
    setFilters,
    searchQuery,
    setSearchQuery,
    sortField,
    sortDirection,
    setSortField,
    setSortDirection,
  } = useReimbursementData();

  const {
    isSideFormOpen,
    setIsSideFormOpen,
    expenseType,
    setExpenseType,
    formKey,
    showColumnModal,
    setShowColumnModal,
    isEditModalOpen,
    setIsEditModalOpen,
    isViewModalOpen,
    setIsViewModalOpen,
    modalPosition,
    selectedRecord,
    handleCloseForm,
    handleView,
    handleEdit,
    handleRowClick,
    handleExpandedSubmit,
    approvalInputRefs,
    isApproving,
  } = useReimbursementActions({ router });

  const [selectedColumns, setSelectedColumns] = useState<string[]>(
    DEFAULT_SELECTED_COLUMNS
  );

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
        cell: (row) => {
          const { cleanSiteName, hasMultipleSites } = getSiteDisplayData(row);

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
        cell: (record) => <StatusBadge status={record.status} />,
      },
    ],
    []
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

    const actionColumn: Column<ReimbursementRecord> = {
      accessorKey: "id",
      header: "Action",
      sortable: false,
      cell: (record) => {
        const status = record.status?.toLowerCase() || "";
        const canEditRow = isFinance && isActionEditableStatus(status);

        return (
          <ActionMenu
            onView={(event) => handleView(record, event)}
            onEdit={() => handleEdit(record)}
            canEdit={canEditRow}
          />
        );
      },
    };

    return [...visibleDataColumns, actionColumn];
  }, [allColumnDefs, selectedColumns, isFinance, handleEdit, handleView]);

  const handleSort = (field: string) => {
    const key = field as SortField;
    if (sortField === key) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
      return;
    }

    setSortField(key);
    setSortDirection("asc");
  };

  const canCreateClaim = canCreate;

  return (
    <div className="font-inter bg-white dark:bg-gray-900 pb-1.5 ">
      <ReimbursementHeader
        canCreateClaim={canCreateClaim}
        onAddClaim={() => setIsSideFormOpen(true)}
        onOpenSummary={() => router.push("/admin/reimbursement/summary")}
        onOpenDisbursement={() =>
          router.push("/admin/reimbursement/disbursement")
        }
      />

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

      <ReimbursementTable
        data={filteredRecords}
        columns={columns}
        isLoading={isLoading}
        sortField={sortField}
        sortDirection={sortDirection}
        onSort={handleSort}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onCustomizeColumns={() => setShowColumnModal(true)}
        renderExpandedRow={(record) => (
          <ReimbursementExpandedRow
            record={record}
            editableStatuses={EDITABLE_STATUSES}
            isFinance={isFinance}
            isApproving={isApproving}
            approvalInputRefs={approvalInputRefs}
            onSubmitApproval={handleExpandedSubmit}
          />
        )}
        onRowClick={handleRowClick}
        pagination={{
          currentPage,
          totalCount,
          pageSize: itemsPerPage,
          totalPages,
          onPageChange: setCurrentPage,
          onPageSizeChange: (size) => {
            setItemsPerPage(size);
            setCurrentPage(1);
          },
        }}
      />

      <ReimbursementModals
        isSideFormOpen={isSideFormOpen}
        onCloseForm={handleCloseForm}
        expenseType={expenseType}
        setExpenseType={setExpenseType}
        formKey={formKey}
        showColumnModal={showColumnModal}
        onCloseColumnModal={() => setShowColumnModal(false)}
        columns={columnConfigs}
        selectedColumns={selectedColumns}
        onSaveColumns={(newColumns) => setSelectedColumns(newColumns)}
        isEditModalOpen={isEditModalOpen}
        onCloseEditModal={() => setIsEditModalOpen(false)}
        isViewModalOpen={isViewModalOpen}
        onCloseViewModal={() => setIsViewModalOpen(false)}
        selectedRecord={selectedRecord}
        modalPosition={modalPosition}
      />
    </div>
  );
};

export default ReimbursementRecordsContainer;
