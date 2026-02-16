import React from "react";
import { cn } from "@/utils/classMerge";

export type SortDirection = "asc" | "desc";

interface SortableHeaderProps {
  label: React.ReactNode;
  sortKey: string;
  currentSortKey: string | null;
  sortDirection: SortDirection;
  onSort: (key: string) => void;
  className?: string;
  sortable?: boolean;
}

export const SortableHeader: React.FC<SortableHeaderProps> = ({
  label,
  sortKey,
  currentSortKey,
  onSort,
  className,
  sortable = true,
}) => {
  return (
    <th
      className={cn(
        "px-2 py-2 text-left text-sm  font-normal text-[#2D2D2D ]",
        sortable && "cursor-pointer hover:text-black group select-none whitespace-nowrap",
        className
      )}
      onClick={sortable ? () => onSort(sortKey) : undefined}
    >
      <div className="flex items-center space-x-1">
        <span className="text-gray-17">{label}</span>
        {sortable && (
          <span className="flex items-center">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="13"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              className={cn(
                "text-gray-17 hover:text-black text-[10px] font-medium 2xl:text-xs transition-transform duration-200",
                currentSortKey === sortKey && "text-black font-bold"
              )}
            >
              <path d="M12 3v18M8 8l4-4 4 4M16 16l-4 4-4-4" />
            </svg>
          </span>
        )}
      </div>
    </th>
  );
};