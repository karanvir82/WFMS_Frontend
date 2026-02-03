import React from "react";
import { Column } from "@/types/tables";
import { SortableHeader , SortDirection} from "@/components/common/SortableHeader";


interface HeaderProps<T> {
  columns: Column<T>[];
  sortColumn?: string | null;
  sortDirection?: SortDirection;
  onSort?: (column: string) => void;
  onCustomizeColumns?: () => void;
  tableHeaderClassName?: string;

}

export function Header<T>({
  columns,
  sortColumn,
  sortDirection = "asc",
  onSort,
  onCustomizeColumns,
  tableHeaderClassName,

}: HeaderProps<T>) {
  return (
    <thead className={`bg-[#Eaeaea]/60 border-b border-gray-200 ${tableHeaderClassName ?? ""}`}>
      <tr>
        {/* Customize Column */}
        <th className="pl-2 w-8 py-2 text-right">
          {onCustomizeColumns && (
            <button
              className="flex items-center space-x-1 hover:opacity-70"
              onClick={onCustomizeColumns}
            >
              <img
                src="/images/icon/customize-icon.svg"
                alt="customize"
                className="w-3 h-3 cursor-pointer"
              />
            </button>
          )}
        </th>

        {/* Dynamic Columns */}
        {columns.map((col) => (
          <SortableHeader
            key={String(col.accessorKey)} 
            label={col.header}
            sortKey={String(col.accessorKey)}
            currentSortKey={sortColumn || null}
            sortDirection={sortDirection}
            onSort={(key) => col.sortable && onSort?.(key)}
            className={col.className}
            sortable={col.sortable !== false}
          />
        ))}

        {/* Search Column */}
     <td ></td>
      </tr>
    </thead>
  );
}