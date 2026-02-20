"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

import Filter from "@/components/common/Filter";
import type { Column } from "@/types/tables";
import { Button } from "@/components/Admin/ui/button";
import { useAuthSession } from "@/hooks/useAuthSession";

import DisbursementHeader from "@/features/reimbursement/disbursement/components/DisbursementHeader";
import DisbursementTable from "@/features/reimbursement/disbursement/components/DisbursementTable";
import DisbursementHistoryPopup from "@/features/reimbursement/disbursement/components/DisbursementHistoryPopup";
import DisbursementModals from "@/features/reimbursement/disbursement/components/DisbursementModals";
import {
  DEFAULT_SELECTED_COLUMNS,
  FINANCE_SELECTED_COLUMNS,
} from "@/features/reimbursement/disbursement/constants/disbursement.constants";
import { useDisbursementActions } from "@/features/reimbursement/disbursement/hooks/useDisbursementActions";
import { useDisbursementData } from "@/features/reimbursement/disbursement/hooks/useDisbursementData";
import type {
  DisbursementContainerProps,
  DisbursementRecord,
  SortField,
} from "@/features/reimbursement/disbursement/types/disbursement.types";

const DisbursementContainer: React.FC<DisbursementContainerProps> = () => {
  const router = useRouter();
  const { userInfo } = useAuthSession();

  const role = userInfo.role || "";

  const {
    records,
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
    setSortField,
    sortDirection,
    setSortDirection,
  } = useDisbursementData();

  const {
    showColumnModal,
    setShowColumnModal,
    popupData,
    isPopupOpen,
    setIsPopupOpen,
    isExportModalOpen,
    setIsExportModalOpen,
    isPaying,
    handleInputChange,
    handleAmountClick,
    handlePayClick,
    handleExportClick,
    handleConfirmExport,
  } = useDisbursementActions();

  const [selectedColumns, setSelectedColumns] = useState<string[]>(
    role === "Finance" ? FINANCE_SELECTED_COLUMNS : DEFAULT_SELECTED_COLUMNS
  );

  const allColumnDefs = useMemo<Column<DisbursementRecord>[]>(() => {
    const defs: Column<DisbursementRecord>[] = [
      {
        accessorKey: "employee_name",
        header: "Employee Name",
        sortable: true,
        className: "font-medium",
      },
      {
        accessorKey: "reported_manager",
        header: "Reported Manager",
        sortable: true,
      },
      {
        accessorKey: "circle",
        header: "Circle",
        sortable: true,
      },
      {
        accessorKey: "total_amount",
        header: "Total Amount",
        sortable: true,
        cell: (record) => {
          const hasPartial = record.paid_so_far > 0;
          const text = hasPartial
            ? `Rs ${record.paid_so_far}/ Rs ${record.total_amount}`
            : `Rs ${record.total_amount}`;
          return (
            <button
              onClick={(event) => handleAmountClick(record, event)}
              className="hover:bg-gray-100 px-2 py-1 -ml-2 rounded transition-colors text-left"
            >
              <span>{text}</span>
            </button>
          );
        },
      },
      {
        accessorKey: "disbursal_col" as keyof DisbursementRecord,
        header: "Disbursal",
        sortable: false,
        cell: (record) => (
          <div className="flex items-center text-gray-400 border-b border-blue-200 w-24 pb-0.5">
            <span className="mr-1 text-sm">Rs</span>
            <input
              type="number"
              placeholder="0"
              key={`amt-${record.id}-${record.paid_so_far}`}
              onChange={(event) =>
                handleInputChange(record.id, "amount", event.target.value)
              }
              className="w-full bg-transparent focus:outline-none text-gray-800 text-sm"
              onWheel={(event) => event.currentTarget.blur()}
            />
          </div>
        ),
      },
      {
        accessorKey: "remarks_col" as keyof DisbursementRecord,
        header: "Remarks",
        sortable: false,
        cell: (record) => {
          if (role === "Finance") {
            return (
              <input
                type="text"
                key={`rem-${record.id}-${record.payment_history.length}`}
                defaultValue={record.remarks}
                onChange={(event) =>
                  handleInputChange(record.id, "remarks", event.target.value)
                }
                placeholder="Remarks if any"
                className="bg-transparent focus:outline-none text-sm w-full placeholder:text-gray-400"
              />
            );
          }

          return (
            <span className="text-sm text-gray-600">
              {record.remarks || "-"}
            </span>
          );
        },
      },
    ];

    return defs.filter((col) => {
      if (col.accessorKey === ("disbursal_col" as string)) {
        return role === "Finance";
      }
      return true;
    });
  }, [handleAmountClick, handleInputChange, role]);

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

    if (role === "Finance") {
      const actionCol: Column<DisbursementRecord> = {
        accessorKey: "action_col" as keyof DisbursementRecord,
        header: "",
        sortable: false,
        cell: (record) => (
          <Button
            className="text-[12px] font-bold px-2 py-1 rounded shadow-sm"
            variant="secondary"
            size="xs"
            disabled={isPaying}
            onClick={() => handlePayClick(record)}
          >
            {isPaying ? <Loader2 className="w-3 h-3 animate-spin" /> : "PAY"}
          </Button>
        ),
      };
      visibleDataColumns.push(actionCol);
    }

    return visibleDataColumns;
  }, [allColumnDefs, selectedColumns, role, isPaying, handlePayClick]);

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
    <div className="font-inter bg-white dark:bg-gray-900 pb-1.5 ">
      <DisbursementHeader
        onOpenReimbursement={() => router.push("/admin/reimbursement")}
        onOpenSummary={() => router.push("/admin/reimbursement/summary")}
        onImport={() => router.push("/admin/reimbursement/Upload")}
        onExport={handleExportClick}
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

      <DisbursementTable
        data={records}
        columns={columns}
        isLoading={isLoading}
        sortField={sortField}
        sortDirection={sortDirection}
        onSort={handleSort}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onCustomizeColumns={() => setShowColumnModal(true)}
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

      <DisbursementHistoryPopup
        isOpen={isPopupOpen}
        onClose={() => setIsPopupOpen(false)}
        data={popupData.record}
        position={popupData.pos}
      />

      <DisbursementModals
        isExportModalOpen={isExportModalOpen}
        onCloseExportModal={() => setIsExportModalOpen(false)}
        onConfirmExport={handleConfirmExport}
        isColumnModalOpen={showColumnModal}
        onCloseColumnModal={() => setShowColumnModal(false)}
        columns={columnConfigs}
        selectedColumns={selectedColumns}
        onSaveColumns={(newColumns) => setSelectedColumns(newColumns)}
      />
    </div>
  );
};

export default DisbursementContainer;
