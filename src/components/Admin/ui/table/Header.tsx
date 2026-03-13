import React from "react";
import { Column } from "@/types/tables";
import {
  SortableHeader,
  SortDirection,
} from "@/components/common/SortableHeader";
import { ColumnFilter } from "@/components/common/ColumnFilter";
import NumberColumnFilter from "@/components/common/FormField/NumberColumnFilter";
import DateColumnFilter from "@/components/common/FormField/DateColumnFilter";
import { ColumnFilterValue, NumberFilterValue, DateFilterValue } from "@/types/filters";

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
  columnFilters?: Record<string, ColumnFilterValue>;
  setColumnFilters?: React.Dispatch<
    React.SetStateAction<Record<string, ColumnFilterValue>>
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
  columnFilters = {},
  setColumnFilters,
  tableContainerRef,
}: HeaderProps<T>) {
  // Calculate if all selectable rows are selected
  const allSelectableSelected = React.useMemo(() => {
    if (!enableSelection || !data || !keyField || !isRowSelectable)
      return false;

    const selectableRows = data.filter((row) => isRowSelectable(row));
    if (selectableRows.length === 0) return false;

    return selectableRows.every((row) =>
      selectedRows?.includes(row[keyField] as string | number),
    );
  }, [data, enableSelection, keyField, selectedRows, isRowSelectable]);

  return (
    <thead
      className={`bg-[#Eaeaea]/60 border-b border-gray-200 ${tableHeaderClassName ?? ""}`}
    >
      <tr>
        {/* Combined Cell: Customize Icon + Select All Checkbox */}
        <th className="pl-2 w-10">
          <div className="flex items-center gap-1">
            {onCustomizeColumns && (
              <button
                className="flex items-center hover:opacity-70 p-1"
                onClick={onCustomizeColumns}
                title="Customize columns"
              >
                <img
                  src="/images/icon/customize-icon.svg"
                  alt="customize"
                  className="w-3.5 h-3.5 cursor-pointer"
                />
              </button>
            )}

            {enableSelection && data && keyField && (
              <input
                type="checkbox"
                checked={allSelectableSelected}
                onChange={(e) => onSelectAll?.(e.target.checked)}
                className="cursor-pointer ml-1"
                title="Select all rows"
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

          return (
            <th key={key} className="relative  ">
              <div className="flex items-center mr-3">
                {/* Sortable Header */}
                <SortableHeader
                  label={col.header}
                  sortKey={key}
                  currentSortKey={sortColumn || null}
                  sortDirection={sortDirection}
                  onSort={(k) => col.sortable && onSort?.(k)}
                  sortable={col.sortable !== false}
                />
                {col.filterable && col.filterType === "multi-select" && (
                  <ColumnFilter
                    columnKey={key}
                    options={options}
                    selectedValue={
                      Array.isArray(columnFilters[key])
                        ? (columnFilters[key] as (string | number)[])
                        : []
                    }
                    onChange={(value) =>
                      setColumnFilters?.((prev) => ({
                        ...prev,
                        [key]: value,
                      }))
                    }
                    containerRef={tableContainerRef}
                    onSearchOptions={col.filterSearch}
                  />
                )}{" " }

                {col.filterable && col.filterType === "number" && (
                  <NumberColumnFilter
                    columnKey={key}
                    selectedValue={
                      !Array.isArray(columnFilters[key])
                        ? (columnFilters[key] as NumberFilterValue)
                        : undefined
                    }
                    onChange={(value) =>
                      setColumnFilters?.((prev) => ({
                        ...prev,
                        [key]: value,
                      }))
                    }
                  />
                )}

                {col.filterable && col.filterType === "date" && (
                  <DateColumnFilter
                    columnKey={key}
                    selectedValue={
                      !Array.isArray(columnFilters[key]) && columnFilters[key]
                        ? (columnFilters[key] as DateFilterValue)
                        : undefined
                    }
                    onChange={(value) =>
                      setColumnFilters?.((prev) => ({
                        ...prev,
                        [key]: value,
                      }))
                    }
                  />
                )}
              </div>
            </th>
          );
        })}

        {/* Empty cell for alignment with action buttons if any */}
        <th className="px-2 py-2 w-8"></th>
      </tr>
    </thead>
  );
}
