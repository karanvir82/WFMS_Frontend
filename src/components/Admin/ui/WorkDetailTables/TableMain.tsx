// components/ReusableTable.tsx
import React, { useState } from "react";
import { TableHeader } from "./TableHeader";
import { TableBody } from "./TableBody";
import { TableProps } from "@/types/WorkDetailTable";

export function ReusableTable<T>({
  columns,
  data,
  className,
  permissions,
  onDataChange,
}: TableProps<T> & {
  permissions?: {
    isPM?: boolean;
    isDH?: boolean;
    isAdmin?: boolean;
  };
  onDataChange?: (data: T[]) => void;
}) {
  return (
    <table className={`min-w-full ${className ?? ""}`}>
      <TableHeader columns={columns} />
      <TableBody
        columns={columns}
        data={data}
        permissions={permissions}
        onDataChange={onDataChange}
      />
    </table>
  );
}

