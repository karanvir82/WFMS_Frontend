"use client";

import React from "react";
import { DataTable } from "@/components/Admin/ui/table";
import { useAttendanceTable } from "@/features/attendance/records/hooks/useAttendanceTable";
import type {
  AttendanceTableProps,
  SortField,
} from "@/features/attendance/records/types/attendance.types";
import type { AttendanceRow } from "@/features/attendance/records/hooks/useAttendanceTable";

const AttendanceTable: React.FC<AttendanceTableProps> = ({
  records,
  isLoading,
  selectedColumns,
  selectedStatuses,
  selectedRowId,
  searchQuery,
  sortField,
  sortDirection,
  onSort,
  onRowClick,
  setSelectedRowId,
  role,
  statusOptions,
  getStatusDisplay,
  getStatusClasses,
  isStatusDisabled,
  onStatusSelect,
  onEdit,
  onCustomizeColumns,
}) => {
  const { columns } = useAttendanceTable({
    selectedColumns,
    selectedStatuses,
    selectedRowId,
    setSelectedRowId,
    searchQuery,
    role,
    statusOptions,
    getStatusDisplay,
    getStatusClasses,
    isStatusDisabled,
    onStatusSelect,
    onEdit,
  });

  return (
    <div className="border border-b-0 border-[#f1f1f1]">
      <DataTable<AttendanceRow>
        data={records}
        columns={columns}
        keyField="id"
        isLoading={isLoading}
        sortColumn={sortField}
        sortDirection={sortDirection}
        onSort={(key) => onSort(key as SortField)}
        onCustomizeColumns={onCustomizeColumns}
        onRowClick={(record) =>
          onRowClick(
            record.employee_id,
            record.date,
            record.id,
            record.action,
            record.status.code
          )
        }
        rowClassName={(record) =>
          selectedRowId === record.id
            ? "bg-blue-50 dark:bg-blue-900"
            : "hover:bg-gray-50"
        }
      />
    </div>
  );
};

export default AttendanceTable;
