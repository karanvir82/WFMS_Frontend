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
}

export const SortableHeader: React.FC<SortableHeaderProps> = ({
  label,
  sortKey,
  currentSortKey,
  onSort,
  className,
}) => {
  return (
    <th
      className={cn(
        "px-2 py-2 text-left text-sm 2xl:text-base font-normal text-[#2D2D2D] cursor-pointer hover:text-black group select-none whitespace-nowrap",
        className
      )}
      onClick={() => onSort(sortKey)}
    >
      <div className="flex items-center space-x-1">
        <span>{label}</span>
        <span className="flex items-center">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="13"
            height="13"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            className={cn(
               "text-[#2d2d2d] hover:text-black text-[10px] font-medium 2xl:text-xs transition-transform duration-200",
               currentSortKey === sortKey && "text-black font-bold"
            )}
          >
            <path d="M12 3v18M8 8l4-4 4 4M16 16l-4 4-4-4" />
          </svg>
        </span>
      </div>
    </th>
  );
};