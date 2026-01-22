import React, { useState } from "react";
// Removed Loader2 as we are using Shimmer now
import { PaginationConfig, Column } from "@/types/tables";
import Pagination from "@/components/TableComponent/pagination";
import { Header } from "@/components/Admin/ui/table/Header";
import { Row } from "@/components/Admin/ui/table/Row";
import { SortDirection } from "@/components/common/SortableHeader";

interface DataTableProps<T> {
  data: T[];
  columns: Column<T>[];
  keyField: keyof T;
  isLoading?: boolean;
  pagination?: PaginationConfig;
  renderExpandedRow?: (item: T) => React.ReactNode;

  // Sorting props
  sortColumn?: string | null;
  sortDirection?: SortDirection;
  onSort?: (column: string) => void;

  // Header Actions
  onCustomizeColumns?: () => void;
  searchQuery?: string;
  onSearchChange?: (val: string) => void;
  onRowClick?: (item: T) => void;
  rowClassName?: string | ((item: T) => string);
}

// Helper to determine width class based on index to mimic organic look
const getShimmerWidth = (index: number) => {
  const widths = ["w-full", "w-3/4", "w-1/2", "w-2/3", "w-3/5"];
  return widths[index % widths.length];
};

const ShimmerRow = ({ columnCount, hasExpander }: { columnCount: number, hasExpander?: boolean }) => (
  <tr>
    {/* Mimic the empty first cell from your snippet (usually for expander/checkbox) */}
    {hasExpander && <td className="pl-2"></td>}
    
    {Array.from({ length: columnCount }).map((_, index) => (
      <td key={index} className="px-2 py-2">
        <div 
          className={`h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse ${getShimmerWidth(index)}`} 
        />
      </td>
    ))}
  </tr>
);

export function DataTable<T extends Record<string, any>>({
  data,
  columns,
  keyField,
  isLoading,
  pagination,
  renderExpandedRow,
  sortColumn,
  sortDirection = "asc",
  onSort,
  onCustomizeColumns,
  searchQuery,
  onSearchChange,
  onRowClick,
  rowClassName,
}: DataTableProps<T>) {

  const [expandedIds, setExpandedIds] = useState<Set<string | number>>(new Set());
  // Removed isSearchOpen if unused, or kept if it was used elsewhere in hidden code. 
  // Assuming strict adherence to snippet provided, keeping state just in case.
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  const toggleRow = (id: string | number) => {
    const newSet = new Set(expandedIds);
    if (newSet.has(id)) newSet.delete(id);
    else newSet.add(id);
    setExpandedIds(newSet);
  };

  return (
    <div className="w-full">
      <div className="overflow-x-auto bg-white rounded-t-lg border border-gray-200 border-b-0">
        <table className="w-full border-collapse">
          <Header
            columns={columns}
            sortColumn={sortColumn}
            sortDirection={sortDirection}
            onSort={onSort}
            onCustomizeColumns={onCustomizeColumns}

          />
          <tbody className="bg-white divide-y divide-[#f1f1f1]">
            {isLoading ? (
              // Render 10 Shimmer Rows to fill the table visually
              Array.from({ length: 10 }).map((_, idx) => (
                <ShimmerRow 
                  key={idx} 
                  columnCount={columns.length} 
                  hasExpander={!!renderExpandedRow} 
                />
              ))
            ) : data.length === 0 ? (
              <tr>
                <td colSpan={columns.length + (renderExpandedRow ? 1 : 0)} className="h-24 text-center text-sm text-gray-500">
                  No records found.
                </td>
              </tr>
            ) : (
              data.map((item) => (
                <Row
                  key={String(item[keyField])}
                  item={item}
                  columns={columns}
                  isExpanded={expandedIds.has(item[keyField] as string | number)}
                  onToggle={() => toggleRow(item[keyField] as string | number)}
                  renderExpandedRow={renderExpandedRow}
                  onRowClick={onRowClick}
                  rowClassName={rowClassName}
                />
              ))
            )}
          </tbody>
        </table>
      </div>

      {pagination && (
        <div className="border border-t-0 border-[#f1f1f1] bg-white rounded-b-lg">
          <Pagination
            currentPage={pagination.currentPage}
            totalCount={pagination.totalCount}
            pageSize={pagination.pageSize}
            totalPages={pagination.totalPages}
            onPageChange={pagination.onPageChange}
            onPageSizeChange={pagination.onPageSizeChange}
            isLoading={isLoading}
            pageSizeOptions={[10, 20, 50, 100]}
          />
        </div>
      )}
    </div>
  );
}