import React from "react";
import { Column } from "@/types/tables";
import {
  SortableHeader,
  SortDirection,
} from "@/components/common/SortableHeader";
import { ColumnFilter } from "@/components/common/ColumnFilter";

interface HeaderProps<T> {
  columns: Column<T>[];
  sortColumn?: string | null;
  sortDirection?: SortDirection;
  onSort?: (column: string) => void;
  onCustomizeColumns?: () => void;
  tableHeaderClassName?: string;
  enableSelection?: boolean;
  selectedRows?: (string | number)[];
  data?: T[];
  keyField?: keyof T;
  onSelectAll?: (checked: boolean) => void;
  isRowSelectable?: (row: T) => boolean;
  columnFilters?: Record<string, (string | number)[]>;
  setColumnFilters?: React.Dispatch<
    React.SetStateAction<Record<string, (string | number)[]>>
 
  >;
      tableContainerRef?: React.RefObject<HTMLElement>;
}

export function Header<T>({
  columns,
  sortColumn,
  sortDirection = "asc",
  onSort,
  onCustomizeColumns,
  tableHeaderClassName,
  enableSelection,
  selectedRows,
  data,
  keyField,
  onSelectAll,
  isRowSelectable,
  columnFilters = {}, // ✅
  setColumnFilters,
      tableContainerRef,
}: HeaderProps<T>) {
  
  return (
    <thead
      className={`bg-[#Eaeaea]/60 border-b border-gray-200 ${tableHeaderClassName ?? ""}`}
    >
      <tr>
        {/* Customize Column */}
        <th className="pl-2 py-2 w-10 ">
          <div className="flex items-center  gap-2">
            {onCustomizeColumns && (
              <button
                className="flex items-center hover:opacity-70"
                onClick={onCustomizeColumns}
              >
                <img
                  src="/images/icon/customize-icon.svg"
                  alt="customize"
                  className="w-3 h-3 cursor-pointer"
                />
              </button>
            )}

            {enableSelection && data && keyField && (
              <input
                type="checkbox"
                onChange={(e) => onSelectAll?.(e.target.checked)}
              />
            )}
          </div>
        </th>

        {/* Dynamic Columns */}
        {columns.map((col) => {
          const key = String(col.accessorKey);

          // derive options: prefer explicit filterOption, otherwise collect unique values from data
          const options = (col as any).filterOption
            ? (col as any).filterOption
            : Array.from(
                new Set((data ?? []).map((item: any) => item[col.accessorKey])),
              )
                .filter(
                  (v: any) => typeof v === "string" || typeof v === "number",
                )
                .map((val: any) => ({ label: String(val), value: val }));

          const selectedValues = columnFilters[key] ?? [];

          return (
            <th key={key} className="relative">
              <div className="flex items-center mr-4">
                {/* Sortable Header */}
                <SortableHeader
                  label={col.header}
                  sortKey={key}
                  currentSortKey={sortColumn || null}
                  sortDirection={sortDirection}
                  onSort={(k) => col.sortable && onSort?.(k)}
                  sortable={col.sortable !== false}
                />

                {col.filterable && (
                  <ColumnFilter
                    columnKey={key}
                    options={options}
                    selectedValues={selectedValues}
                    onChange={(values) =>
                      setColumnFilters?.((prev) => ({
                        ...prev,
                        [key]: values,
                      }))
                    }
                     containerRef={tableContainerRef} 
                  />
                )}
              </div>
            </th>
          );
        })}

        {/* Search Column */}
        <td></td>
      </tr>
    </thead>
  );
}
