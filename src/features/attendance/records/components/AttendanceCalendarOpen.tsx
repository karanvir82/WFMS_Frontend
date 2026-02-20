"use client";

import React from "react";

import { Button } from "@/components/Admin/ui/button";
import { Calendar, ChevronDown } from "lucide-react";
import type { AttendanceCalendarOpenProps } from "@/features/attendance/records/types/attendance.types";

const AttendanceCalendarOpen: React.FC<AttendanceCalendarOpenProps> = ({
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
}) => {
  return (
    <div className="relative">
      <button
        onClick={onToggleCalendar}
        className="px-2 py-0.5 flex bg-[#FAFAFA] items-center justify-center text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-[#e3e3e3] border border-gray-300 dark:border-gray-600 rounded-[3px] hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors duration-200"
        title="Select Month and Year"
      >
        <Calendar className="w-4 h-3.5 mr-1 text-gray-500 dark:text-gray-300" />
        <span className="text-sm">
          {months[selectedMonth]} {selectedYear}
        </span>
      </button>

      {isCalendarOpen && (
        <div className="absolute left-0 top-full mt-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-md shadow-lg z-50 w-48 p-3">
          <div className="space-y-3">
            <div className="relative">
              <label className="block text-xs 2xl:text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Year
              </label>
              <button
                onClick={onToggleYearDropdown}
                className="flex items-center justify-between w-full px-2 py-1 text-xs 2xl:text-sm border border-gray-300 dark:border-gray-600 rounded cursor-pointer dark:bg-gray-700 dark:text-white"
              >
                <span>{tempSelectedYear}</span>
                <span className="w-3 h-3 text-gray-600">
                  <ChevronDown
                    className={`w-3 h-3 transform transition-transform ${
                      isYearDropdownOpen ? "rotate-180" : ""
                    }`}
                  />
                </span>
              </button>

              {isYearDropdownOpen && (
                <div className="absolute mt-1 w-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded shadow-lg max-h-40 overflow-y-auto z-50">
                  {Array.from({ length: 30 }, (_, i) => {
                    const year = currentYear - i;
                    return (
                      <button
                        key={year}
                        onClick={() => onSelectYear(year)}
                        className={`block w-full text-left px-2 py-1 text-xs 2xl:text-sm cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700 ${
                          tempSelectedYear === year
                            ? "bg-blue-50 dark:bg-blue-900 text-blue-600 dark:text-blue-300"
                            : "text-gray-700 dark:text-gray-300"
                        }`}
                      >
                        {year}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="relative">
              <label className="block text-xs 2xl:text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Month
              </label>
              <button
                onClick={onToggleMonthDropdown}
                className="flex items-center justify-between w-full px-2 py-1 text-xs 2xl:text-sm border border-gray-300 dark:border-gray-600 rounded cursor-pointer dark:bg-gray-700 dark:text-white"
              >
                <span>{months[tempSelectedMonth]}</span>
                <span className="w-3 h-3 text-gray-600">
                  <ChevronDown
                    className={`w-3 h-3 transform transition-transform ${
                      isMonthDropdownOpen ? "rotate-180" : ""
                    }`}
                  />
                </span>
              </button>

              {isMonthDropdownOpen && (
                <div className="absolute mt-1 w-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded shadow-lg max-h-40 overflow-y-auto z-50">
                  {months.map((month, index) => {
                    const isFutureMonth =
                      tempSelectedYear === currentYear && index > currentMonth;
                    return (
                      <button
                        key={month}
                        onClick={() => {
                          if (!isFutureMonth) {
                            onSelectMonth(index);
                          }
                        }}
                        disabled={isFutureMonth}
                        className={`block w-full text-left px-2 py-1 text-xs 2xl:text-sm cursor-pointer ${
                          isFutureMonth
                            ? "text-gray-400 cursor-not-allowed"
                            : "hover:bg-gray-100 dark:hover:bg-gray-700"
                        } ${
                          tempSelectedMonth === index
                            ? "bg-blue-50 dark:bg-blue-900 text-blue-600 dark:text-blue-300"
                            : "text-gray-700 dark:text-gray-300"
                        }`}
                      >
                        {month}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="flex space-x-2 pt-2">
              <Button
                variant="secondary"
                size="xs"
                className="flex-1"
                onClick={onApplyDateSelection}
              >
                Apply
              </Button>
              <Button
                variant="outline"
                size="xs"
                className="flex-1"
                onClick={onCancelDateSelection}
              >
                Cancel
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AttendanceCalendarOpen;
