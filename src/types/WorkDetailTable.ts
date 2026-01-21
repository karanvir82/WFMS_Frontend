// types/WorkDetailTable.ts
import React from "react";

export interface Column<T> {
  header: string;
  accessor:
    | keyof T
    | ((
        row: T,
        index: number,
        handleChange?: (field: keyof T, value: any) => void
      ) => React.ReactNode);
  width?: string | number;
  isEditable?: boolean;
  editableType?: "text" | "number" | "textarea";
}

export interface TableHeaderProps<T> {
  columns: Column<T>[];
}

export interface TableProps<T> {
  columns: Column<T>[];
  data: T[];
  className?: string;
}

export interface TableBodyProps<T> {
  columns: Column<T>[];
  data: T[];
  permissions?: {
    isPM?: boolean;
    isDH?: boolean;
    isAdmin?: boolean;
  };
}

