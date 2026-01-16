import React from "react";
import { Plus, Minus } from "lucide-react"; 
import {cn} from "@/utils/classMerge";
import { Column } from "@/types/tables";

interface RowProps<T> {
  row: T;
  columns: Column<T>[];
  isExpanded: boolean;
  onToggleExpand: () => void;
  renderExpandedRow?: (item: T) => React.ReactNode;
}

export function Row<T>({ 
  row, 
  columns, 
  isExpanded, 
  onToggleExpand, 
  renderExpandedRow 
}: RowProps<T>) {
  return (
    <>
      <tr className={cn(
          "border-b border-gray-100 transition-colors hover:bg-gray-50", 
          isExpanded ? "bg-gray-50 border-b-0" : "" 
      )}>
        
        {/* 1. RENDER EXPAND BUTTON (Crucial for your Green +) */}
        {renderExpandedRow && (
          <td className="px-2 py-3 align-middle w-12">
            <button
              onClick={(e) => {
                e.stopPropagation();
                onToggleExpand();
              }}
              className={cn(
                  "flex items-center justify-center w-5 h-5 rounded border transition-colors",
                  isExpanded 
                    ? "text-white border-red-500 bg-red-500" // Open State
                    : "text-green-600 border-green-600 bg-transparent hover:bg-green-50" // Closed State
              )}
            >
              {isExpanded ? <Minus size={12} strokeWidth={3} /> : <Plus size={12} strokeWidth={3} />}
            </button>
          </td>
        )}

        {/* 2. Data Cells */}
        {columns.map((col, index) => (
          <td key={index} className={cn("px-2 py-3 text-sm text-[#5c5c5c]", col.className)}>
            {col.cell 
              ? col.cell(row) 
              : (row[col.accessorKey] as React.ReactNode)}
          </td>
        ))}
      </tr>

      {/* 3. EXPANDED CONTENT ROW */}
      {isExpanded && renderExpandedRow && (
        <tr className="bg-white">
          <td colSpan={columns.length + 1} className="p-0 border-b border-gray-200 shadow-inner">
            <div className="animate-in slide-in-from-top-2 fade-in duration-200 w-full">
               {renderExpandedRow(row)}
            </div>
          </td>
        </tr>
      )}
    </>
  );
}