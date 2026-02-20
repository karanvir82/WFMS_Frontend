"use client";

import React from "react";
import Breadcrumbs from "@/components/Breadcrumbs/Breadcrumb";
import { PageHeader } from "@/components/common/PageHeader";
import { MenuDropdown } from "@/components/Admin/ui/ImportExportMenu/ImportExportMenu";
import { Button } from "@/components/Admin/ui/button";
import { ExportIcon } from "@/components/Admin/svg/svg";
import { MoreHorizontal } from "lucide-react";
import AttendanceCalendarOpen from "@/features/attendance/records/components/AttendanceCalendarOpen";
import type { AttendanceHeaderProps } from "@/features/attendance/records/types/attendance.types";

const AttendanceHeader: React.FC<AttendanceHeaderProps> = ({
  title,
  onSummarize,
  breadcrumbs,
  months,
  selectedYear,
  selectedMonth,
  tempSelectedYear,
  tempSelectedMonth,
  currentYear,
  currentMonth,
  isCalendarOpen,
  isYearDropdownOpen,
  isMonthDropdownOpen,
  onToggleCalendar,
  onToggleYearDropdown,
  onToggleMonthDropdown,
  onSelectYear,
  onSelectMonth,
  onApplyDateSelection,
  onCancelDateSelection,
  canCreate,
  hasFullAccess,
  isCheckedIn,
  dayCompleted,
  isProcessingAttendance,
  isLoading,
  onAttendanceClick,
  onExportClick,
}) => {
  return (
    <div className="flex justify-between items-center mb-1 mt-[-10px]">
      <div className="flex items-center space-x-2">
        <PageHeader
          title={title}
          dropdownItems={[{ label: "Summarize Record", onClick: onSummarize }]}
        />
      </div>

      <div className="flex items-center space-x-1">
        <Breadcrumbs items={breadcrumbs} />

        <AttendanceCalendarOpen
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
        />


        {(canCreate || hasFullAccess) && (
          <Button
            onClick={onAttendanceClick}
            disabled={dayCompleted || isProcessingAttendance || isLoading}
            className={`gap-1 rounded-[3px] text-white ${
              dayCompleted
                ? "bg-gray-400"
                : isCheckedIn
                  ? "bg-red-500 hover:bg-red-600 border-red-500"
                  : "bg-[#F7AC25] hover:bg-[#E8993F] border-[#F7AC25]"
            }`}
          >
            {isLoading || isProcessingAttendance ? (
              <>
                <span>{isProcessingAttendance ? "Processing..." : "Loading..."}</span>
              </>
            ) : (
              <>
                <span>
                  {dayCompleted
                    ? "Day Completed"
                    : isCheckedIn
                      ? "End your day"
                      : "Start your day"}
                </span>
                <div className="bg-white text-[8px] w-2.5 h-2.5 flex items-center justify-center rounded">
                  <span
                    className={`${
                      dayCompleted
                        ? "text-gray-400"
                        : isCheckedIn
                          ? "text-red-500"
                          : "text-[#F7AC25]"
                    } text-sm font-bold`}
                  >
                    {dayCompleted ? "✓" : isCheckedIn ? "−" : "+"}
                  </span>
                </div>
              </>
            )}
          </Button>
        )}

        <MenuDropdown
          items={[
            {
              label: "Export",
              icon: <ExportIcon className="w-3.5 h-3.5 mt-0.5 text-blue-600" />,
              onClick: onExportClick,
            },
          ]}
          trigger={<MoreHorizontal className="w-4 h-4 rotate-90" />}
        />
      </div>
    </div>
  );
};

export default AttendanceHeader;
