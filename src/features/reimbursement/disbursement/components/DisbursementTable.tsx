"use client";

import React from "react";

import { DataTable } from "@/components/Admin/ui/table";
import type { DisbursementTableProps } from "../types/disbursement.types";

const DisbursementTable: React.FC<DisbursementTableProps> = ({
  data,
  columns,
  isLoading,
  sortField,
  sortDirection,
  onSort,
  searchQuery,
  onSearchChange,
  onCustomizeColumns,
  pagination,
}) => {
  return (
    <DataTable
      data={data}
      columns={columns}
      keyField="id"
      isLoading={isLoading}
      sortColumn={sortField}
      sortDirection={sortDirection}
      onSort={onSort}
      searchQuery={searchQuery}
      onSearchChange={onSearchChange}
      onCustomizeColumns={onCustomizeColumns}
      pagination={pagination}
    />
  );
};

export default DisbursementTable;
