import { ReactNode } from "react";

export interface Column<T> {
  header: string | ReactNode;
  accessorKey: keyof T;
  className?: string;
  sortable?: boolean; // Key feature for sorting
  cell?: (item: T) => ReactNode;
}

export interface PaginationConfig {
  currentPage: number;
  totalCount: number;
  pageSize: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
}