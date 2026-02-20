"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";

import ExportModal from "@/shared/export/components/ExportModal";
import AttendanceHeader from "@/features/attendance/records/components/AttendanceHeader";
import { useAttendanceContext } from "@/components/Admin/context/AttendanceContext";
import { useAttendanceExport } from "@/features/attendance/records/hooks/useAttendanceExport";
import { useAttendanceStatus } from "@/hooks/useAttendanceInfo";
import { useAttendanceCalendar } from "@/features/attendance/records/hooks/useAttendanceCalendar";
import { useAttendanceDayCompletion } from "@/features/attendance/records/hooks/useAttendanceDayCompletion";
import { useAttendanceCheckInOut } from "@/features/attendance/records/hooks/useAttendanceCheckInOut";
import { attendanceSummaryRoute } from "@/features/attendance/records/constants/attendance.constants";
import type { AttendanceHeaderContainerProps } from "@/features/attendance/records/types/attendance.types";

const AttendanceHeaderContainer: React.FC<AttendanceHeaderContainerProps> = ({
  title,
  breadcrumbs,
  onSummarize,
  canView,
  canCreate,
  hasFullAccess,
  sessionStatus,
}) => {
  const router = useRouter();
  const {
    selectedYear,
    selectedMonth,
    setSelectedYear,
    setSelectedMonth,
    attendanceRecords,
    refetchAttendance,
  } = useAttendanceContext();
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);

  const {
    months,
    currentYear,
    currentMonth,
    isCalendarOpen,
    isYearDropdownOpen,
    isMonthDropdownOpen,
    tempSelectedYear,
    tempSelectedMonth,
    onToggleCalendar,
    onToggleYearDropdown,
    onToggleMonthDropdown,
    onSelectYear,
    onSelectMonth,
    onApplyDateSelection,
    onCancelDateSelection,
  } = useAttendanceCalendar({
    selectedYear,
    selectedMonth,
    setSelectedYear,
    setSelectedMonth,
  });

  const { handleConfirmExport } = useAttendanceExport({
    selectedYear,
    selectedMonth,
    onClose: () => setIsExportModalOpen(false),
  });

  const {
    data: attendanceStatus,
    refetch: refetchAttendanceStatus,
  } = useAttendanceStatus(canView);

  const isCheckedIn =
    attendanceStatus?.code === 200 &&
    attendanceStatus?.data?.checked_in === true;

  const { dayCompleted } = useAttendanceDayCompletion(attendanceRecords);

  const { isProcessingAttendance, handleAttendanceClick } =
    useAttendanceCheckInOut({
      canCreate,
      hasFullAccess,
      sessionStatus,
      isCheckedIn,
      dayCompleted,
      refetchAttendance: refetchAttendance ?? undefined,
      refetchAttendanceStatus: refetchAttendanceStatus ?? undefined,
    });

  const handleSummarize =
    onSummarize ?? (() => router.push(attendanceSummaryRoute));

  return (
    <>
      <AttendanceHeader
        title={title}
        onSummarize={handleSummarize}
        breadcrumbs={breadcrumbs}
        months={months}
        selectedYear={selectedYear}
        selectedMonth={selectedMonth}
        tempSelectedYear={tempSelectedYear}
        tempSelectedMonth={tempSelectedMonth}
        currentYear={currentYear}
        currentMonth={currentMonth}
        isCalendarOpen={isCalendarOpen}
        isYearDropdownOpen={isYearDropdownOpen}
        isMonthDropdownOpen={isMonthDropdownOpen}
        onToggleCalendar={onToggleCalendar}
        onToggleYearDropdown={onToggleYearDropdown}
        onToggleMonthDropdown={onToggleMonthDropdown}
        onSelectYear={onSelectYear}
        onSelectMonth={onSelectMonth}
        onApplyDateSelection={onApplyDateSelection}
        onCancelDateSelection={onCancelDateSelection}
        canCreate={canCreate}
        hasFullAccess={hasFullAccess}
        isCheckedIn={isCheckedIn}
        dayCompleted={dayCompleted}
        isProcessingAttendance={isProcessingAttendance}
        isLoading={false}
        onAttendanceClick={handleAttendanceClick}
        onExportClick={() => setIsExportModalOpen(true)}
      />
      <ExportModal
        open={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
        onConfirm={handleConfirmExport}
      />
    </>
  );
};

export default AttendanceHeaderContainer;
