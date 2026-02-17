import React from "react";
import { Plus, Minus } from "lucide-react";
import { cn } from "@/utils/classMerge";
import { Column } from "@/types/tables";

interface RowProps<T> {
  item: T;
  columns: Column<T>[];
  isExpanded: boolean;
  onToggle: () => void;
  renderExpandedRow?: (item: T) => React.ReactNode;
  onRowClick?: (item: T) => void;
  rowClassName?: string | ((item: T) => string);
  enableSelection?: boolean;
  selectedRows?: (string | number)[];
  onRowSelect?: (id: string | number) => void;
  isRowSelectable?: (row: T) => boolean;
  keyField?: keyof T;
  showExpandIcon?: boolean;
}

export function Row<T extends Record<string, any>>({
  item,
  columns,
  isExpanded,
  onToggle,
  renderExpandedRow,
  onRowClick,
  rowClassName,
  enableSelection,
  selectedRows,
  onRowSelect,
  isRowSelectable,
  keyField,
  showExpandIcon = true,
}: RowProps<T>) {
  // Calculate the row class based on the item
  const calculatedRowClassName =
    typeof rowClassName === "function" ? rowClassName(item) : rowClassName;

  // Determine if this row is selectable
  const isSelectable = isRowSelectable?.(item) ?? true;

  // Safely get the row ID with type checking
  const rowId = keyField ? item[keyField] : undefined;
  const isSelected =
    rowId !== undefined && selectedRows?.includes(rowId as any);

  return (
    <>
      {/* Main Data Row */}
      <tr
        onClick={() => onRowClick?.(item)}
        className={cn(
          "transition-colors group last:border-0 cursor-pointer hover:bg-gray-50",
          calculatedRowClassName,
          isExpanded ? "bg-gray-50/50 border-b-0" : "border-b border-[#f1f1f1]",
          isSelected && "bg-blue-50/30",
        )}
      >
        {/* Combined Cell: Checkbox + Expand Icon */}
        <td className="pl-2 py-2 w-12 ">
          <div className="flex items-center gap-1">
            {/* Checkbox - only when selection is enabled */}

            {/* Expand/Collapse Icon - only when expanded row is available */}
            {/* Expand / Collapse Icon */}
            {showExpandIcon && renderExpandedRow ? (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onToggle();
                }}
                className={cn(
                  "w-4 h-4 ml-1 rounded text-white flex items-center justify-center transition-colors shadow-sm",
                  isExpanded
                    ? "bg-red-500 hover:bg-red-600"
                    : "bg-green-500 hover:bg-green-600",
                )}
                title={isExpanded ? "Collapse" : "Expand"}
              >
                {isExpanded ? (
                  <Minus size={9} strokeWidth={3} />
                ) : (
                  <Plus size={9} strokeWidth={3} />
                )}
              </button>
            ) : (
              <div className="w-4 h-4 flex-shrink-0" />
            )}

            {enableSelection && keyField && rowId !== undefined && (
              <input
                type="checkbox"
                disabled={!isSelectable}
                checked={isSelected}
                onChange={() => onRowSelect?.(rowId as string | number)}
                onClick={(e) => e.stopPropagation()}
                className={cn(
                  "cursor-pointer ml-1.5",
                  !isSelectable && "cursor-not-allowed opacity-50",
                )}
                title={isSelectable ? "Select row" : "Row cannot be selected"}
              />
            )}
          </div>
        </td>

        {/* Data Cells */}
        {columns.map((col) => (
          <td
            key={String(col.accessorKey)}
            className={cn("px-2 py-1 text-sm text-[#5c5c5c]", col.className)}
          >
            {col.cell
              ? col.cell(item, isExpanded, onToggle)
              : (item[col.accessorKey] as React.ReactNode)}
          </td>
        ))}

        {/* Empty cell for alignment with potential action buttons */}
        <td className="px-2 py-1 w-8"></td>
      </tr>

      {/* Expanded Content */}
      {isExpanded && renderExpandedRow && renderExpandedRow(item)}
    </>
  );
}
