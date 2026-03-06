"use client";

import React, { useRef, useState, useCallback, useEffect } from "react";
import { createPortal } from "react-dom";
import { DayPicker } from "react-day-picker";
import "react-day-picker/dist/style.css";
import { DateFilterValue } from "@/types/filters";
import { FilterIcon } from "@/components/Admin/svg/svg";
import { DatePicker } from "rsuite";
import "rsuite/dist/rsuite.min.css";

interface DateColumnFilterProps {
  columnKey: string;
  selectedValue?: DateFilterValue;
  onChange: (value: DateFilterValue | undefined) => void;
}

const DateColumnFilter: React.FC<DateColumnFilterProps> = ({
  columnKey,
  selectedValue,
  onChange,
}) => {
  const [open, setOpen] = useState(false);
  const [tempDate, setTempDate] = useState<Date | null>(
    selectedValue?.date ? new Date(selectedValue.date) : null
  );

  const [position, setPosition] = useState<{ top: number; left: number } | null>(null);

  const buttonRef = useRef<HTMLDivElement>(null);

  const formatDate = (date: Date) => {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  };

  const handleDateChange = (date: Date | null) => {
    if (date) {
      setTempDate(date);
      onChange({ date: formatDate(date) });
      setOpen(false);
    }
  };

  const handleClear = () => {
    setTempDate(null);
    onChange(undefined);
    setOpen(false);
  };

  const updatePosition = useCallback(() => {
    if (open && buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect();

      const pickerHeight = 340;
      const pickerWidth = 280;

      let left = rect.left;
      let top = rect.bottom + 6;

      if (rect.left + pickerWidth > window.innerWidth) {
        left = window.innerWidth - pickerWidth - 10;
      }

      if (rect.bottom + pickerHeight > window.innerHeight) {
        top = rect.top - pickerHeight - 6;
      }

      setPosition({
        top: Math.max(10, top),
        left: Math.max(10, left),
      });
    }
  }, [open]);

  useEffect(() => {
    updatePosition();
  }, [open, updatePosition]);

  useEffect(() => {
    if (!open) return;

    const handleScroll = () => updatePosition();
    const handleResize = () => updatePosition();

    window.addEventListener("scroll", handleScroll, true);
    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("scroll", handleScroll, true);
      window.removeEventListener("resize", handleResize);
    };
  }, [open, updatePosition]);

  useEffect(() => {
    if (!open) return;

    const handleClickOutside = (e: MouseEvent) => {
      if (
        buttonRef.current &&
        !buttonRef.current.contains(e.target as Node) &&
        !(e.target as Element).closest(".date-picker-dropdown")
      ) {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [open]);

  const handleFilterClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setOpen((prev) => !prev);
  };

  return (
    <>
      <div ref={buttonRef} className="relative flex items-center">
        <button
          onClick={handleFilterClick}
          className="flex items-center p-1 hover:opacity-70"
          title="Filter by date"
        >
          <FilterIcon className="cursor-pointer text-gray-500 hover:text-blue-600 -ml-2" />
        </button>
      </div>

     {open && position &&
  createPortal(
    <div
      className="date-picker-dropdown bg-white rounded-md shadow-lg p-2"
      style={{
        position: "fixed",
        top: `${position.top}px`,
        left: `${position.left}px`,
        zIndex: 9999,
      }}
      onClick={(e) => e.stopPropagation()}
    >
      <DayPicker
        mode="single"
        selected={tempDate ?? undefined}
        onSelect={(date) => handleDateChange(date ?? null)}
        className="text-sm"
        styles={{
          caption: { fontSize: "14px" },
          day: { width: "28px", height: "28px", fontSize: "12px" },
          head_cell: { fontSize: "11px" },
        }}
      />

      {/* Buttons */}
      <div className="flex justify-between mt-2 px-2 pb-1">
        <button
          onClick={() => {
            setTempDate(null);
            onChange(undefined);
          }}
          className="text-xs text-red-600 hover:underline"
        >
          Clear
        </button>

        <button
          onClick={() => setOpen(false)}
          className="text-xs text-gray-500 hover:underline"
        >
          Close
        </button>
      </div>
    </div>,
    document.body
  )}
    </>
  );
};

export default DateColumnFilter;