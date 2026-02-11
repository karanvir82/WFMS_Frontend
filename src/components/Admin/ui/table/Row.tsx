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
}

export function Row<T>({
  item,
  columns,
  isExpanded,
  onToggle,
  renderExpandedRow,
  onRowClick,
  rowClassName,
}: RowProps<T>) {
  // Calculate the row class based on the item
  const calculatedRowClassName = typeof rowClassName === "function" 
    ? rowClassName(item) 
    : rowClassName;

  return (
    <>
      {/* Main Data Row */}
      <tr
        onClick={() => onRowClick?.(item)}
        className={cn(
          "transition-colors group last:border-0 cursor-pointer",
          calculatedRowClassName, // Apply the calculated class
          isExpanded
            ? "bg-gray-50/50 border-b-0"
            : "border-b border-[#f1f1f1]"
        )}
      >
        {/* Toggle Button Column */}
        <td className={`pl-2 py-2 text-right w-8 align-middle`}>
          {renderExpandedRow && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onToggle();
              }}
              className={cn(
                "w-4 h-4 rounded text-white flex items-center justify-center transition-colors shadow-sm",
                isExpanded 
                  ? "bg-red-500 hover:bg-red-600" 
                  : "bg-green-500 hover:bg-green-600"
              )}
            >
              {isExpanded ? <Minus size={10} strokeWidth={3} /> : <Plus size={10} strokeWidth={3} />}
            </button>
          )}
        </td>

        {/* Data Cells */}
        {columns.map((col) => (
          <td key={String(col.accessorKey)} className={cn("px-2 py-1 text-sm text-[#5c5c5c]", col.className)}>
            {col.cell 
                ? col.cell(item, isExpanded, onToggle) 
                : (item[col.accessorKey] as React.ReactNode)
            }
          </td>
        ))}

        {/* Spacer for Search/Actions Column */}
        <td className="px-2 py-1"></td>
      </tr>

      {/* Expanded Content */}
      {isExpanded && renderExpandedRow && (
         renderExpandedRow(item)
      )}
    </>
  );
}