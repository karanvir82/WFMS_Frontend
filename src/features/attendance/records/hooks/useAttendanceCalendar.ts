import { useMemo, useState } from "react";

import {
  attendanceMonths,
  getCurrentDateParts,
} from "@/features/attendance/records/constants/attendance.constants";
import type { UseAttendanceCalendarOptions } from "@/features/attendance/records/types/attendance.types";

export const useAttendanceCalendar = ({
  selectedYear,
  selectedMonth,
  setSelectedYear,
  setSelectedMonth,
}: UseAttendanceCalendarOptions) => {
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const [isYearDropdownOpen, setIsYearDropdownOpen] = useState(false);
  const [isMonthDropdownOpen, setIsMonthDropdownOpen] = useState(false);
  const [tempSelectedYear, setTempSelectedYear] = useState(selectedYear);
  const [tempSelectedMonth, setTempSelectedMonth] = useState(selectedMonth);

  const { currentYear, currentMonth } = useMemo(
    () => getCurrentDateParts(),
    []
  );
  const months = attendanceMonths;

  const onToggleCalendar = () => setIsCalendarOpen((prev) => !prev);
  const onToggleYearDropdown = () => setIsYearDropdownOpen((prev) => !prev);
  const onToggleMonthDropdown = () => setIsMonthDropdownOpen((prev) => !prev);

  const onSelectYear = (year: number) => {
    setTempSelectedYear(year);
    setIsYearDropdownOpen(false);
  };

  const onSelectMonth = (month: number) => {
    setTempSelectedMonth(month);
    setIsMonthDropdownOpen(false);
  };

  const onApplyDateSelection = () => {
    setSelectedYear(tempSelectedYear);
    setSelectedMonth(tempSelectedMonth);
    setIsCalendarOpen(false);
  };

  const onCancelDateSelection = () => {
    setTempSelectedYear(selectedYear);
    setTempSelectedMonth(selectedMonth);
    setIsCalendarOpen(false);
  };

  return {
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
  };
};
