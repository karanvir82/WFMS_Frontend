// components/TableHeader.tsx
import { TableHeaderProps } from "@/types/WorkDetailTable";
import React from "react";

export function TableHeader<T>({ columns }: TableHeaderProps<T>) {
  return (
    <thead className="bg-white text-blue-light-8 font-semibold border-b border-gray-14 text-[15.71px]">
      <tr>
        {columns.map((col, idx) => (
          <th
            key={idx}
            style={{ width: col.width }}
            className={`px-2 py-2 text-center`}
          >
            {col.header}
          </th>
        ))}
      </tr>
    </thead>
  );
}