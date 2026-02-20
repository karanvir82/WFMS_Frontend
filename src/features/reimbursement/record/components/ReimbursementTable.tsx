"use client";

import React from "react";

import { DataTable } from "@/components/Admin/ui/table";
import type { ReimbursementTableProps } from "../types/reimbursement.types";

const ReimbursementTable: React.FC<ReimbursementTableProps> = ({
  data,
  columns,
  isLoading,
  sortField,
  sortDirection,
  onSort,
  searchQuery,
  onSearchChange,
  onCustomizeColumns,
  renderExpandedRow,
  onRowClick,
  pagination,
}) => {
  return (
    <DataTable
      data={data}
      columns={columns}
      keyField="id"
      isLoading={isLoading}
      sortColumn={sortField as string}
      sortDirection={sortDirection}
      onSort={onSort}
      searchQuery={searchQuery}
      onSearchChange={onSearchChange}
      onCustomizeColumns={onCustomizeColumns}
      renderExpandedRow={renderExpandedRow}
      onRowClick={onRowClick}
      pagination={pagination}
    />
  );
};

export default ReimbursementTable;
