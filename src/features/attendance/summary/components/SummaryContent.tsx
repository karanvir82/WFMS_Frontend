"use client";

import React, { useCallback, useMemo, useState } from "react";

import AbsentList from "@/components/Admin/AttendanceListAbsent/AttendanceListAbset";
import { Button } from "@/components/Admin/ui/button";
import Filter from "@/components/common/Filter";
import SummaryHeaderContainer from "@/features/attendance/summary/components/SummaryHeaderContainer";
import SummarySidebar from "@/features/attendance/summary/components/SummarySidebar";
import SummaryTable from "@/features/attendance/summary/components/SummaryTable";
import type { EmployeeAttendanceCount } from "@/types/Summarize";
import type {
  AttendanceSummaryRecord,
  SummaryContentProps,
} from "@/features/attendance/summary/types/summary.types";

const SummaryContent: React.FC<SummaryContentProps> = ({
  title,
  breadcrumbs,
  onNavigateAttendance,
  fetchSummary,
  summaryData,
  isLoading,
  employeeAttendanceData,
  isEmployeeAttendanceLoading,
  onFilterChange,
  currentPage,
  totalCount,
  itemsPerPage,
  totalPages,
  onPageChange,
  onPageSizeChange,
}) => {
  const [showDetailView, setShowDetailView] = useState(false);
  const [selectedEmployee, setSelectedEmployee] =
    useState<EmployeeAttendanceCount | null>(null);

  const attendanceRecords = useMemo<AttendanceSummaryRecord[]>(() => {
    const records = summaryData?.data?.records ?? [];

    return records.map((record, index) => {
      const absentDays = record.days_absent;
      const presentDays = record.days_present;
      const totalDays = record.total_working_days;

      const employeeString = `${record.employee_name} (${presentDays}/${totalDays})`;

      return {
        id: index + 1 + (currentPage - 1) * itemsPerPage,
        circle: record.circle || "-",
        manager: record.reporting_manager.name || "-",
        employee: employeeString,
        absent: absentDays ? `${absentDays} days` : "-",
        originalData: record,
      } as AttendanceSummaryRecord;
    });
  }, [summaryData, currentPage, itemsPerPage]);

  const employeeList = useMemo(() => {
    const list = employeeAttendanceData?.data ?? [];

    return list.map((emp, index) => ({
      id: emp.employee_id ?? index + 1,
      employee: `${emp.employee_name ?? "N/A"} (${emp.attendance_count}/${emp.total_working_days})`,
      originalData: emp,
    }));
  }, [employeeAttendanceData]);

  const handleRowClick = useCallback((record: AttendanceSummaryRecord) => {
    setShowDetailView(true);

    if (record.originalData) {
      setSelectedEmployee({
        employee_id: record.originalData.employee_id,
        employee_name: record.originalData.employee_name,
        attendance_count: record.originalData.days_present,
        total_working_days: record.originalData.total_working_days,
      });
    }
  }, []);

  const handleBackClick = useCallback(() => {
    setShowDetailView(false);
    setSelectedEmployee(null);
  }, []);

  return (
    <>
      <SummaryHeaderContainer
        title={title}
        showDetailView={showDetailView}
        onNavigateAttendance={onNavigateAttendance}
        breadcrumbs={breadcrumbs}
       
        fetchSummary={fetchSummary}
      />
      {showDetailView && (
        <div className="mb-1">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleBackClick}
            className="gap-1 text-[#1763D0] hover:text-[#0d4ea6]"
            leftIcon={
              <svg
                className="w-4 h-4 text-[#1763D0]"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M10 19l-7-7m0 0l7-7m-7 7h18"
                />
              </svg>
            }
          >
            Back to Summary
          </Button>
        </div>
      )}

      {!showDetailView && (
        <Filter onFilterChange={onFilterChange} showKeyword={false} showAddFilter={false} />
      )}

      <div className={`${showDetailView ? "flex items-start gap-1" : ""}`}>
        {showDetailView && (
          <SummarySidebar
            employees={employeeList}
            isLoading={isEmployeeAttendanceLoading}
            selectedEmployeeId={selectedEmployee?.employee_id}
            onSelectEmployee={setSelectedEmployee}
          />
        )}

        <div className={showDetailView ? "flex-1" : "w-full"}>
          {showDetailView ? (
            <AbsentList employeeId={selectedEmployee?.employee_id} />
          ) : (
            <SummaryTable
              records={attendanceRecords}
              isLoading={isLoading}
              onRowClick={handleRowClick}
              showDetailView={showDetailView}
              currentPage={currentPage}
              totalCount={totalCount}
              itemsPerPage={itemsPerPage}
              totalPages={totalPages}
              onPageChange={onPageChange}
              onPageSizeChange={onPageSizeChange}
            />
          )}
        </div>
      </div>
    </>
  );
};

export default SummaryContent;
