"use client";

import React, { useState, useRef, useEffect } from "react";
import { DateRangePicker } from "rsuite";
import "rsuite/dist/rsuite.min.css";

import { FilterProps } from "@/types/filter";
import { CalendarClock, ChevronDown, Clock, X, Search } from "lucide-react";
const formatLocalDate = (date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};
export default function Filter({
  onFilterChange,
  showKeyword = true,
  showAddFilter = true,
}: FilterProps) {
  /* -------------------- STATE -------------------- */
  const [isDateDropdownOpen, setIsDateDropdownOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState<string>("");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [tempRange, setTempRange] = useState<[Date, Date] | null>(null);
  const [datePickerPosition, setDatePickerPosition] = useState<
    "left" | "right"
  >("left");

  const pickerRef = useRef<any>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  /* -------------------- DATE MAP -------------------- */
  const dateFilterMap: Record<string, string> = {
    Today: "today",
    "This Month": "this_month",
    "Previous Month": "previous_month",
    "Previous Quater": "previous_quarter",
    "Previous Year": "previous_year",
  };

  const dateOptions = [
    "Today",
    "This Month",
    "Previous Month",
    "Previous Quater",
    "Previous Year",
    "Custom Date",
  ];

  /* -------------------- SMART POSITIONING -------------------- */
  useEffect(() => {
    if (isDateDropdownOpen && buttonRef.current) {
      const buttonRect = buttonRef.current.getBoundingClientRect();
      const viewportWidth = window.innerWidth;
      const dropdownWidth = 160; // w-40 = 160px
      const spaceOnRight = viewportWidth - buttonRect.right;
      const spaceOnLeft = buttonRect.left;

      // If there's not enough space on the right, position to the left
      if (spaceOnRight < dropdownWidth && spaceOnLeft > dropdownWidth) {
        setDatePickerPosition("right");
      } else {
        setDatePickerPosition("left");
      }
    }
  }, [isDateDropdownOpen]);

  /* -------------------- DERIVED STATE -------------------- */
  const isAnyFilterApplied =
    Boolean(selectedDate) ||
    Boolean(tempRange) ||
    (showKeyword && searchQuery.trim() !== "");

  const handleDateSelect = (option: string) => {
    setIsDateDropdownOpen(false);

    if (option === "Custom Date") {
      setTimeout(() => pickerRef.current?.open(), 0);
      return;
    }

    setSelectedDate(option);
    setTempRange(null);

    // Clear all existing filters first
    const resetFilters: any = {
      date_filter: undefined,
      from_date: undefined,
      to_date: undefined,
      keyword: undefined,
    };

    if (option === "Today") {
      const today = new Date();
      const todayStr = today.toISOString().split("T")[0];
      onFilterChange?.({
        ...resetFilters,
        from_date: todayStr,
        to_date: todayStr,
      });
      return;
    }

    const apiValue = dateFilterMap[option];
    if (apiValue) {
      onFilterChange?.({
        ...resetFilters,
        date_filter: apiValue,
      });
    }
  };

  const handleRangeChange = (range: [Date, Date] | null) => {
    setTempRange(range);

    if (range && range[0] && range[1]) {
      setSelectedDate("Custom Date");

      // Clear other date filters when setting custom range
      onFilterChange?.({
        date_filter: undefined,
        from_date: formatLocalDate(range[0]),
        to_date: formatLocalDate(range[1]),
      });
    }
  };

  /* -------------------- OUTSIDE CLICK -------------------- */
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setIsDateDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const today = new Date();
  today.setHours(23, 59, 59, 999);

  return (
    <div className="flex items-center gap-4 mb-2">
      <div className="relative" ref={dropdownRef}>
        <button
          ref={buttonRef}
          onClick={() => setIsDateDropdownOpen((p) => !p)}
          className="flex items-center gap-2 font-normal text-sm text-[#5C5C5C] bg-[#FAFAFA] px-3 py-0.5 rounded-md border border-[#e5e5e5]"
        >
          <CalendarClock size={16} /> {selectedDate || "Select Date"}{" "}
          <ChevronDown size={16} />
        </button>

        {isDateDropdownOpen && (
          <div
            className={`absolute mt-1 w-40 bg-white border rounded-md shadow-lg z-50 ${
              datePickerPosition === "right" ? "right-0" : "left-0"
            }`}
          >
            {dateOptions.map((option) => (
              <button
                key={option}
                onClick={() => handleDateSelect(option)}
                className="flex items-center gap-2 w-full px-3 py-2 text-xs hover:bg-gray-100"
              >
                <input
                  type="checkbox"
                  checked={selectedDate === option}
                  readOnly
                  className="accent-[#1763D0]"
                />
                <span>{option}</span>
              </button>
            ))}
          </div>
        )}

        {/* DateRangePicker with smart positioning */}
        <div
          className={`absolute ${datePickerPosition === "right" ? "right-0" : "left-0"} top-full mt-1 z-50`}
        >
          <DateRangePicker
            ref={pickerRef}
            value={tempRange}
            onChange={handleRangeChange}
            placement={
              datePickerPosition === "right" ? "bottomEnd" : "bottomStart"
            }
            format="yyyy-MM-dd"
            shouldDisableDate={(date) => {
              if (!date) return false;
              return date > today;
            }}
            showOneCalendar
            container={() => dropdownRef.current!}
            style={{ visibility: "hidden", height: 0 }}
          />
        </div>
      </div>

      {/* SEARCH INPUT */}
      {showKeyword && (
        <div className="relative text-[#5C5C5C]">
          <Search
            size={16}
            className="absolute left-2 top-1/2 -translate-y-1/2"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              onFilterChange?.({
                keyword: e.target.value,
                date_filter: undefined,
                from_date: undefined,
                to_date: undefined,
              });
            }}
            placeholder="Keywords"
            className="text-sm placeholder:text-[#5C5C5C] pl-8 pr-2 py-1 bg-[#FAFAFA] w-36 rounded-md border border-[#e5e5e5] outline-none focus:outline-none focus:ring-0 focus:border-[#e5e5e5]"
          />
        </div>
      )}

      {/* ADD FILTER */}
      {showAddFilter && (
        <button className="px-6 py-1 text-sm bg-[#FAFAFA] border rounded-md">
          Add Filter +
        </button>
      )}
    </div>
  );
}
