"use client";

import React, { useState, useRef, useEffect } from "react";
import { DateRangePicker } from "rsuite";
import "rsuite/dist/rsuite.min.css";

import { FilterProps } from "@/types/filter";
import { CalendarClock, ChevronDown, Clock, X } from "lucide-react";

export default function Filter({
    onFilterChange,
    showKeyword = true,
    showAddFilter = true,
}: FilterProps) {
    /* -------------------- STATE -------------------- */
    const [isDateDropdownOpen, setIsDateDropdownOpen] = useState(false);
    const [selectedDate, setSelectedDate] = useState<string>("");

    const [searchQuery, setSearchQuery] = useState<string>("");

    // rsuite date range value
    const [tempRange, setTempRange] = useState<[Date, Date] | null>(null);

    const pickerRef = useRef<any>(null);
    const dropdownRef = useRef<HTMLDivElement>(null);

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

    /* -------------------- DERIVED STATE -------------------- */
    const isAnyFilterApplied =
        Boolean(selectedDate) ||
        Boolean(tempRange) ||
        (showKeyword && searchQuery.trim() !== "");

    /* -------------------- HANDLERS -------------------- */
    const handleDateSelect = (option: string) => {
        setIsDateDropdownOpen(false);

        if (option === "Custom Date") {
            setTimeout(() => pickerRef.current?.open(), 0);
            return;
        }

        setSelectedDate(option);
        setTempRange(null);

        if (option === "Today") {
            const today = new Date();
            const todayStr = today.toISOString().split("T")[0];
            onFilterChange?.({ from_date: todayStr, to_date: todayStr });
            return;
        }

        const apiValue = dateFilterMap[option];
        if (apiValue) {
            onFilterChange?.({ date_filter: apiValue });
        }
    };

    const handleRangeChange = (range: [Date, Date] | null) => {
        setTempRange(range);

        if (range && range[0] && range[1]) {
            setSelectedDate("Custom Date");

            onFilterChange?.({
                from_date: range[0].toISOString().split("T")[0],
                to_date: range[1].toISOString().split("T")[0],
            });
        }
    };

    const handleClearFilters = () => {
        setTempRange(null);
        setSelectedDate("");
        setSearchQuery("");
        onFilterChange?.({});
    };


    /* -------------------- OUTSIDE CLICK -------------------- */
    useEffect(() => {
        const handleClickOutside = (e: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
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
                    onClick={() => setIsDateDropdownOpen((p) => !p)}
                    className="flex items-center gap-2 text-sm text-[#5C5C5C] bg-[#FAFAFA] px-3 py-1 rounded-md border border-[#e5e5e5]"
                >
                    <CalendarClock size={16} /> {selectedDate || "Select Date"} <ChevronDown size={16} />
                </button>

                {isDateDropdownOpen && (
                    <div className="absolute left-0 mt-1 w-48 bg-white border rounded-md shadow-lg z-50">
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

                {/* DateRangePicker (anchored below Select Date) */}
                <div className="absolute left-0 top-full mt-1">
                    <DateRangePicker
                        ref={pickerRef}
                        value={tempRange}
                        onChange={handleRangeChange}
                        placement="bottomStart"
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

            {/* CLEAR BUTTON (only when filters applied) */}
            {isAnyFilterApplied && (
                <button
                    onClick={handleClearFilters}
                    className=" px-2 py-1 border rounded text-red-600 gap-0.2 flex text-sm border-red-600 bg-white"
                >
                    <X size={19} /> Clear
                </button>
            )}

            {/* SEARCH INPUT (replaces keyword dropdown) */}
            {showKeyword && (
                <div className="relative">
                    <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => {
                            setSearchQuery(e.target.value);
                            onFilterChange?.({ keyword: e.target.value });
                        }}
                        placeholder="Search"
                        className="text-sm px-2 py-1 bg-[#FAFAFA] rounded-md border border-[#e5e5e5]"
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
