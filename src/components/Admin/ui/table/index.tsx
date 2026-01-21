import React, { useState } from "react";
import { Loader2 } from "lucide-react";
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
               <tr>
                 <td colSpan={columns.length + 2} className="h-32 text-center">
                   <div className="flex flex-col items-center justify-center gap-2 text-gray-500">
                     <Loader2 className="animate-spin text-blue-600" size={24} />
                     <span className="text-sm">Loading data...</span>
                   </div>
                 </td>
               </tr>
            ) : data.length === 0 ? (
               <tr>
                 <td colSpan={columns.length + 2} className="h-24 text-center text-sm text-gray-500">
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