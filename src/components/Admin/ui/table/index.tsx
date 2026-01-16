"use client";

import React, { useState } from "react";
import { Loader2 } from "lucide-react";
import { Header } from "./Header";
import { Row } from "./Row";

// Use YOUR existing Pagination component path
import Pagination from "@/components/TableComponent/pagination"; 

import { Column, PaginationConfig } from "@/types/tables";

interface DataTableProps<T> {
  data: T[];
  columns: Column<T>[];
  keyField: keyof T; 
  isLoading?: boolean;
  onSort?: (col: keyof T, dir: "asc" | "desc") => void;
  renderExpandedRow?: (item: T) => React.ReactNode;
  pagination?: PaginationConfig;
}

export function DataTable<T extends Record<string, any>>({
  data,
  columns,
  keyField,
  isLoading,
  onSort,
  renderExpandedRow,
  pagination,
}: DataTableProps<T>) {
  
  const [expandedIds, setExpandedIds] = useState<Set<string | number>>(new Set());

  const toggleRow = (id: string | number) => {
    const newSet = new Set(expandedIds);
    if (newSet.has(id)) newSet.delete(id);
    else newSet.add(id);
    setExpandedIds(newSet);
  };

  return (
    <>
    <div className="w-full flex flex-col gap-4">
      {/* Table Container */}
      <div className="w-full border-none bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            
            <Header 
              columns={columns} 
              onSort={onSort} 
              expandable={!!renderExpandedRow} 
            />

            <tbody className="divide-y divide-gray-100 bg-white">
              {isLoading ? (
                <tr>
                  <td 
                    colSpan={columns.length + (renderExpandedRow ? 1 : 0)} 
                    className="h-32 text-center text-gray-500"
                  >
                    <div className="flex flex-col items-center justify-center gap-2">
                      <Loader2 className="animate-spin text-[#1763D0]" size={24} />
                      <span>Loading data...</span>
                    </div>
                  </td>
                </tr>
              ) : data.length === 0 ? (
                <tr>
                  <td 
                    colSpan={columns.length + (renderExpandedRow ? 1 : 0)} 
                    className="h-24 text-center text-gray-500"
                  >
                    No records found.
                  </td>
                </tr>
              ) : (
                data.map((item) => (
                  <Row
                    key={String(item[keyField])}
                    row={item}
                    columns={columns}
                    isExpanded={expandedIds.has(item[keyField])}
                    onToggleExpand={() => toggleRow(item[keyField])}
                    renderExpandedRow={renderExpandedRow}
                  />
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination */}
      
    </div>
    {pagination && (
        <Pagination
          currentPage={pagination.currentPage}
          totalCount={pagination.totalCount}
          pageSize={pagination.pageSize}
          totalPages={pagination.totalPages}
          onPageChange={pagination.onPageChange}
          onPageSizeChange={pagination.onPageSizeChange}
        />
      )}
      </>
  );
}