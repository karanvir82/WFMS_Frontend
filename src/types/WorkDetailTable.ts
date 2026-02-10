// types/WorkDetailTable.ts
import React from "react";
export interface Column<T> {
  header: string;
  accessor:
    | keyof T
    | ((row: T, index: number) => React.ReactNode);

  width?: string | number;

  isEditable?: boolean;
  editableType?: "text" | "number" | "textarea";
  placeholder?: string;
  /** ✅ NEW — column decides if it can be edited */
  canEdit?: (row: T) => boolean;
    hideEmpty?: (row: T) => boolean;
}


export interface TableHeaderProps<T> {
  columns: Column<T>[];
}

export interface TableProps<T> {
  columns: Column<T>[];
  data: T[];
  className?: string;
  isLoading?: boolean;
    renderExpandedRow?: (
    row: T,
    rowIndex: number,
    onChange: (rowIndex: number, field: keyof T, value: any) => void
  ) => React.ReactNode;
}

export interface TableBodyProps<T> {
  columns: Column<T>[];
  data: T[];
  permissions?: {
    isPM?: boolean;
    isDH?: boolean;
    isAdmin?: boolean;
  };
  isLoading?: boolean;
   renderExpandedRow?: (
    row: T,
    rowIndex: number,
    onChange: (rowIndex: number, field: keyof T, value: any) => void
  ) => React.ReactNode;
}



