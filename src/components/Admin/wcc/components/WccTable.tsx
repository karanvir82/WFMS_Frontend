"use client";

import React from "react";
import Tabs from "@/components/Admin/ui/tab/Tab";
import { DataTable } from "@/components/Admin/ui/table";

import { CustomizeColumnsModal } from "@/components/common/CustomizeColumn";
import { Button } from "../../ui/button";
import { cn } from "@/utils/classMerge";
import {  WccTableItem, WccTableProps } from "../types/wcc.types";

import { StatusBadge } from "@/components/common/StatusBadge";

const WccTableSection: React.FC<WccTableProps> = ({
  tabs,
  activeTab,
  onTabChange,
  data,
  columns,
  sortField,
  sortDirection,
  onSort,
  searchQuery,
  onSearchChange,
  pagination,
  isCustomizeOpen,
  setIsCustomizeOpen,
  allColumns,
  visibleColumns,
  setVisibleColumns,
  selectedRows = [],
  handleRowSelect,
  handleSelectAll,
  isRowSelectable,
  onRowClick,
  onSubmit,
  onCancel,
  isSubmitting,
  isLoading,
    columnFilters,
    setColumnFilters,

    isDH,
    isFinance,
}) => {
  const isSelectionEnabled = activeTab==="Pending" && (isDH || isFinance) ; // Only enable selection for Pending tab and specific roles

  // Custom cell renderers specific to WCC
  const enhancedColumns = React.useMemo(() => {
    return columns.map((col) => {
      // If it's the status column, use the WCC status color
    if (col.accessorKey === "wcc_status") {
  return {
    ...col,
    cell: (row: WccTableItem) => (
      <StatusBadge status={row.wcc_status} />
    ),
  };
}

      return col;
    });
  }, [columns]);

  return (
    <>
      <div className="relative mt-2 flex justify-between items-center">
        {/* Left: Tabs */}
        <Tabs tabs={tabs} activeTab={activeTab} onChange={onTabChange} />

        {/* Right: Action Buttons (only when rows selected) */}
{(isDH || isFinance) && (
        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            size="xs"
            onClick={onSubmit}
            isLoading={isSubmitting}
            disabled={selectedRows.length === 0}
          >
            Submit
          </Button>

          <Button
            variant="outline"
            size="xs"
            onClick={onCancel}
            disabled={selectedRows.length === 0}
          >
            Cancel
          </Button>
        </div>)}
      </div>

      {/* Table */}
      <DataTable
        data={data}
        columns={enhancedColumns}
        keyField="id"
        sortColumn={sortField as string}
        sortDirection={sortDirection}
        onSort={onSort}
        searchQuery={searchQuery}
        onSearchChange={onSearchChange}
        onCustomizeColumns={() => setIsCustomizeOpen(true)}
        pagination={pagination}
        rowClassName={(row) =>
          cn(
            "whitespace-nowrap",
            row.wcc_status === "Invoiced" && "text-gray-16",
          )
        }
        tableClassName="overflow-x-auto"
        enableSelection={isSelectionEnabled}
        selectedRows={isSelectionEnabled ? selectedRows : []}
        onRowSelect={isSelectionEnabled ? handleRowSelect : undefined}
        onSelectAll={isSelectionEnabled ? handleSelectAll : undefined}
        isRowSelectable={isRowSelectable}
        onRowClick={onRowClick}
        isLoading={isLoading}
          columnFilters={columnFilters}
          setColumnFilters={setColumnFilters}
          
      />

      {/* Customize Columns Modal */}
      <CustomizeColumnsModal
        isOpen={isCustomizeOpen}
        onClose={() => setIsCustomizeOpen(false)}
        columns={allColumns.map((col) => ({
          key: col.accessorKey as string,
          label: col.header as string,
        }))}
        selectedColumns={visibleColumns}
        onSave={(cols) => {
          setVisibleColumns(cols as string[]);
          setIsCustomizeOpen(false);
        }}
        title="Customize WCC Columns"
      />
    </>
  );
};

export default WccTableSection;
