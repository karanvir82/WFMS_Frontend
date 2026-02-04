// components/ReusableTable.tsx
import React, { useState } from "react";
import { TableHeader } from "./TableHeader";
import { TableBody } from "./TableBody";
import { TableProps } from "@/types/WorkDetailTable";
import styles from "@/components/Admin/AttendanceDetails/WorkDetailComponent/reimbursement.module.css";


export function ReusableTable<T>({
  columns,
  data,
  className,
  onDataChange,
  renderExpandedRow,
}: TableProps<T> & {
  onDataChange?: (data: T[]) => void;
}) {
  return (
<table className={styles.reimbursementTable}>


      <TableHeader columns={columns} />
      <TableBody
        columns={columns}
        data={data}
        onDataChange={onDataChange}
        renderExpandedRow={renderExpandedRow}
      />
    </table>
  );
}



