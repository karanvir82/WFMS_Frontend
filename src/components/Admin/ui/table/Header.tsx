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
    enableSelection?: boolean;
  selectedRows?: (string | number)[];
  data?: T[];
  keyField?: keyof T;
  onSelectAll?: (checked: boolean) => void;
   isRowSelectable?: (row: T) => boolean;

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

}: HeaderProps<T>) {
  return (
    <thead className={`bg-[#Eaeaea]/60 border-b border-gray-200 ${tableHeaderClassName ?? ""}`}>
      <tr>

        {/* Customize Column */}
<th className="pl-2 py-2 w-10">
  <div className="flex items-center justify-end gap-2">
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