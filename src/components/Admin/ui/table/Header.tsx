import React from "react";
import { Column } from "@/types/tables";
import { SortableHeader , SortDirection} from "@/components/common/SortableHeader";
import { Search } from "lucide-react";

interface HeaderProps<T> {
  columns: Column<T>[];
  sortColumn?: string | null;
  sortDirection?: SortDirection;
  onSort?: (column: string) => void;
  onCustomizeColumns?: () => void;
  searchQuery?: string;
  onSearchChange?: (val: string) => void;
  isSearchOpen: boolean;
  setIsSearchOpen: (val: boolean) => void;
}

export function Header<T>({
  columns,
  sortColumn,
  sortDirection = "asc",
  onSort,
  onCustomizeColumns,
  searchQuery,
  onSearchChange,
  isSearchOpen,
  setIsSearchOpen,
}: HeaderProps<T>) {
  return (
    <thead className="bg-[#Eaeaea]/60 border-b border-gray-200">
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
        <th className="px-2 py-2 text-left w-10">
          <div className="flex items-center">
            {isSearchOpen && onSearchChange ? (
              <div className="flex items-center bg-white border border-gray-300 rounded px-1 animate-in fade-in slide-in-from-right-2 duration-200">
                <input
                  autoFocus
                  type="text"
                  value={searchQuery}
                  onChange={(e) => onSearchChange(e.target.value)}
                  onBlur={() => !searchQuery && setIsSearchOpen(false)}
                  className="w-24 text-xs outline-none py-0.5"
                  placeholder="Search..."
                />
                <Search
                  className="w-3 h-3 text-gray-500 ml-1 cursor-pointer"
                  onClick={() => setIsSearchOpen(false)}
                />
              </div>
            ) : (
              <Search
                className="w-3.5 h-3.5 text-[#2D2D2D] cursor-pointer hover:text-black"
                onClick={() => setIsSearchOpen(true)}
              />
            )}
          </div>
        </th>
      </tr>
    </thead>
  );
}