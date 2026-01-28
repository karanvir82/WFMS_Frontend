// components/ReusableTable.tsx
import React, { useState } from "react";
import { TableHeader } from "./TableHeader";
import { TableBody } from "./TableBody";
import { TableProps } from "@/types/WorkDetailTable";

export function ReusableTable<T>({
  columns,
  data,
  className,
  onDataChange,
}: TableProps<T> & {
  onDataChange?: (data: T[]) => void;
}) {
  return (
    <table className={`min-w-full ${className ?? ""}`}>
      <TableHeader columns={columns} />
      <TableBody
        columns={columns}
        data={data}
        onDataChange={onDataChange}
      />
    </table>
  );
}


