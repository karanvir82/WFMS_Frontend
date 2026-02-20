"use client";

import React from "react";

import styles from "@/components/Admin/AttendanceDetails/WorkDetailComponent/reimbursement.module.css";
import { ReusableTable } from "@/components/Admin/ui/WorkDetailTables/TableMain";
import { TableActions } from "@/components/Admin/ui/WorkDetailTables/TableActionSubmitCancel";
import { TravelExpandedView } from "@/components/Admin/AttendanceDetails/WorkDetailComponent/TravelExpandedView";
import type { ReimbursementSectionProps } from "@/features/attendance/details/types/AttendanceDetailComponents.types";

const ReimbursementSection: React.FC<ReimbursementSectionProps> = ({
  columns,
  data,
  onDataChange,
  isLoading,
  isPM,
  isDH,
  isDirty,
  isSubmitting,
  onSubmit,
  onCancel,
}) => {
  return (
    <div className="mt-1">
      <ReusableTable
        columns={columns}
        data={data}
        className={styles.reimbursementTable}
        onDataChange={onDataChange}
        isLoading={isLoading}
        renderExpandedRow={(row, rowIndex, onChange) => {
          const isTravel =
            row.expenseType?.toLowerCase() === "travel" ||
            row.expenseType?.toLowerCase() === "travelling";

          if (!isTravel) return null;

          return (
            <TravelExpandedView
              row={row}
              rowIndex={rowIndex}
              onChange={onChange}
              isPM={isPM}
              isDH={isDH}
            />
          );
        }}
      />

      <TableActions
        show={isPM || isDH}
        submitLabel="SUBMIT"
        cancelLabel="CANCEL"
        onSubmit={onSubmit}
        onCancel={onCancel}
        isSubmitting={isSubmitting}
        disableSubmit={!isDirty}
      />
    </div>
  );
};

export default ReimbursementSection;
