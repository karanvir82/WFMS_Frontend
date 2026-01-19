// components/ReusableTable.tsx
import React, { useState } from "react";
import { TableHeader } from "./TableHeader";
import { TableBody } from "./TableBody";
import { TableProps } from "@/types/WorkDetailTable";

export function ReusableTable<T>({ 
  columns, 
  data: initialData, 
  className, 
  onDataChange,

  pmApprovalGiven = false
}: TableProps<T> & { 

  pmApprovalGiven?: boolean;
}) {
  const [data, setData] = useState<T[]>(initialData);

  const handleDataChange = (newData: T[]) => {
    setData(newData);
    onDataChange?.(newData);
  };

  return (
    <table className={`min-w-full ${className ?? ""}`}>
      <TableHeader columns={columns} />
      <TableBody 
        columns={columns} 
        data={data} 
        onDataChange={handleDataChange}
  
       
      />
    </table>
  );
}