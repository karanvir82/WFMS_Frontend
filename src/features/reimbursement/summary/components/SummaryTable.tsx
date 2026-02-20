"use client";

import React from "react";

import { DataTable } from "@/components/Admin/ui/table";
import type { SummaryTableProps } from "../types/summary.types";

const SummaryTable: React.FC<SummaryTableProps> = ({
  data,
  columns,
  isLoading,
  sortField,
  sortDirection,
  onSort,
  renderExpandedRow,
  pagination,
  onCustomizeColumns,
}) => {
  return (
    <DataTable
      data={data}
      columns={columns}
      isLoading={isLoading}
      keyField="id"
      sortColumn={sortField}
      sortDirection={sortDirection}
      onSort={onSort}
      onCustomizeColumns={onCustomizeColumns}
      renderExpandedRow={renderExpandedRow}
      pagination={pagination}
    />
  );
};

export default SummaryTable;
