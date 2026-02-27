import React, { useMemo, useState } from "react";
import { PaginationConfig, Column } from "@/types/tables";
import Pagination from "@/components/TableComponent/pagination";
import { Header } from "@/components/Admin/ui/table/Header";
import { Row } from "@/components/Admin/ui/table/Row";
import { SortDirection } from "@/components/common/SortableHeader";

interface DataTableProps<T> {
  data: T[];
  columns: Column<T>[];
  tableClassName?: string;
  tableHeaderClassName?: string;

  keyField: keyof T;
  isLoading?: boolean;
  pagination?: PaginationConfig;
  renderExpandedRow?: (item: T) => React.ReactNode;

  sortColumn?: string | null;
  sortDirection?: SortDirection;
  onSort?: (column: string) => void;

  onCustomizeColumns?: () => void;
  searchQuery?: string;
  onSearchChange?: (val: string) => void;
  onRowClick?: (item: T) => void;
  rowClassName?: string | ((item: T) => string);

  enableSelection?: boolean;

  selectedRows?: (string | number)[];
  onRowSelect?: (id: string | number) => void;
  onSelectAll?: (checked: boolean) => void;
  isRowSelectable?: (row: T) => boolean;
    columnFilters?: Record<string, string | number | null>; // Changed from array to single value
    setColumnFilters?: React.Dispatch<
      React.SetStateAction<Record<string, string | number | null>> // Changed from array to single value
    >;
}

// Helper to determine width class based on index to mimic organic look
const getShimmerWidth = (index: number) => {
  const widths = ["w-full", "w-3/4", "w-1/2", "w-2/3", "w-3/5"];
  return widths[index % widths.length];
};

const ShimmerRow = ({
  columnCount,
  hasExpander,
}: {
  columnCount: number;
  hasExpander?: boolean;
}) => (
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
  tableHeaderClassName,
  enableSelection = false,
  onRowClick,
  rowClassName,
  tableClassName,
  selectedRows,
  onRowSelect,
  onSelectAll,
  isRowSelectable,
  columnFilters,
  setColumnFilters
}: DataTableProps<T>) {
  const [expandedIds, setExpandedIds] = useState<Set<string | number>>(
    new Set(),
  );
  const tableContainerRef = React.useRef<HTMLDivElement>(null);

  const toggleRow = (id: string | number) => {
    const newSet = new Set(expandedIds);
    if (newSet.has(id)) newSet.delete(id);
    else newSet.add(id);
    setExpandedIds(newSet);
  };

  return (
    <>
      {/* Scoped scrollbar styling */}
      <style>{`
 .datatable-scroll::-webkit-scrollbar {
  width: 10px;
  height: 10px;
}

.datatable-scroll::-webkit-scrollbar-thumb 
{ background: #d1d5db; 
border-radius: 5px; }
 .datatable-scroll::-webkit-scrollbar-track { background: transparent; }

.datatable-scroll {
  scrollbar-width: auto; /* not thin */
}

      `}</style>

      <div className={`w-full font-inter `}>
        <div className=" bg-white border border-[#f1f1f1] border-b-0  datatable-scroll">
          <div className={`datatable-scroll   ref={tableContainerRef}  relative ${tableClassName ?? ""}`}>
            <table className="min-w-max w-full ">
              <Header
                columns={columns}
                sortColumn={sortColumn}
                sortDirection={sortDirection}
                onSort={onSort}
                tableHeaderClassName={tableHeaderClassName}
                data={data}
                keyField={keyField}
                onCustomizeColumns={onCustomizeColumns}
                enableSelection={enableSelection}
                selectedRows={selectedRows}
                onSelectAll={onSelectAll}
                isRowSelectable={isRowSelectable}
                columnFilters={columnFilters}
                setColumnFilters={setColumnFilters}
                  tableContainerRef={tableContainerRef}
              />

              {/* Scrollable body */}

              <tbody className="bg-white divide-y divide-[#f1f1f1]">
                {isLoading ? (
                  Array.from({ length: 10 }).map((_, idx) => (
                    <ShimmerRow
                      key={idx}
                      columnCount={columns.length}
                      hasExpander={!!renderExpandedRow}
                    />
                  ))
                ) : data.length === 0 ? (
                  <tr>
                    <td
                      colSpan={
                        columns.length +
                        1 + // spacer column
                        (renderExpandedRow ? 1 : 0) +
                        (onCustomizeColumns ? 1 : 0)
                      }
                      className="h-24 text-center text-sm text-gray-500"
                    >
                      No records found.
                    </td>
                  </tr>
                ) : (
                  data.map((item) => (
                    <Row
                      key={String(item[keyField])}
                      item={item}
                      columns={columns}
                      isExpanded={expandedIds.has(
                        item[keyField] as string | number,
                      )}
                      onToggle={() =>
                        toggleRow(item[keyField] as string | number)
                      }
                      renderExpandedRow={renderExpandedRow}
                      onRowClick={onRowClick}
                      rowClassName={rowClassName}
                      enableSelection={enableSelection}
                      keyField={keyField}
                      selectedRows={selectedRows}
                      onRowSelect={onRowSelect}
                      isRowSelectable={isRowSelectable}
                    />
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {pagination && (
          <div className="border border-t-0  border-[#f1f1f1] bg-white rounded-b-lg">
            {data.length !== 0 && (
              <Pagination
                currentPage={pagination.currentPage}
                totalCount={pagination.totalCount}
                pageSize={pagination.pageSize}
                totalPages={pagination.totalPages}
                onPageChange={pagination.onPageChange}
                onPageSizeChange={pagination.onPageSizeChange}
                isLoading={isLoading}
              />
            )}
          </div>
        )}
      </div>
    </>
  );
}
