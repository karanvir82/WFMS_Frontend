import { ReactNode } from "react";

export interface Column<T> {
  header: string | ReactNode;
  accessorKey: keyof T;
  className?: string;
  filterable?: boolean; 
  sortable?: boolean;
  cell?: (item: T,isExpanded?: boolean, onToggle?: () => void) => ReactNode;
  filterOption?: { label: string; value: string | number }[]; // <-- fix here
  rowClassName?: (row: T) => string;
  filterType?: "multi-select" | "number" | "text" | "date";
  filterSearch?: (query: string) => void;
}


export interface PaginationConfig {
  currentPage: number;
  totalCount: number;
  pageSize: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
}