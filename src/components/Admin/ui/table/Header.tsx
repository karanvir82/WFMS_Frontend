import React from "react";
import { ArrowUpDown, ArrowUp, ArrowDown } from "lucide-react";
import {cn} from "@/utils/classMerge";
import { Column } from "@/types/tables";
interface HeaderProps<T> {
  columns: Column<T>[];
  onSort?: (column: keyof T, direction: "asc" | "desc") => void;
  expandable?: boolean;
}

export function Header<T>({ columns, onSort, expandable }: HeaderProps<T>) {
  // We keep track of local sort state just for the arrow visual
  const [sortConfig, setSortConfig] = React.useState<{ key: keyof T; dir: "asc" | "desc" } | null>(null);

  const handleHeaderClick = (key: keyof T) => {
    if (!onSort) return;
    
    // Toggle direction: If active is asc, go desc. Otherwise asc.
    let direction: "asc" | "desc" = "asc";
    if (sortConfig && sortConfig.key === key && sortConfig.dir === "asc") {
      direction = "desc";
    }

    setSortConfig({ key, dir: direction });
    onSort(key, direction);
  };

  return (
    <thead className="bg-[#Eaeaea]/60 border-b border-gray-200">
      <tr>
        {/* 1. Reserved cell for Expand Button */}
        {expandable && <th className="w-12 px-2 py-2"></th>}

        {/* 2. Render Columns */}
        {columns.map((col, index) => (
          <th
            key={index}
            className={cn(
              "px-2 py-2 text-left text-sm 2xl:text-base font-normal text-[#2D2D2D] select-none whitespace-nowrap",
              col.sortable ? "cursor-pointer hover:bg-black/5" : "",
              col.className
            )}
            onClick={() => col.sortable && handleHeaderClick(col.accessorKey)}
          >
            <div className="flex items-center gap-1">
              {col.header}
              {/* 3. Render Sort Arrows */}
              {col.sortable && (
                <span className="text-gray-400">
                   {sortConfig?.key === col.accessorKey ? (
                       sortConfig.dir === "asc" ? <ArrowUp size={12} /> : <ArrowDown size={12} />
                   ) : (
                       <ArrowUpDown size={12} />
                   )}
                </span>
              )}
            </div>
          </th>
        ))}
      </tr>
    </thead>
  );
}