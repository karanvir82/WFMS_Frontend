"use client";

import React, { useEffect, useRef, useState } from "react";

import { ListIcon } from "@/components/Admin/svg/svg";
import { formatTime } from "@/utils/helper";
import type { HistoryPopoverProps } from "@/features/attendance/details/types/AttendanceDetailComponents.types";

const HistoryPopover: React.FC<HistoryPopoverProps> = ({ history }) => {
  const [isOpen, setIsOpen] = useState(false);
  const popoverRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        popoverRef.current &&
        !popoverRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const formatDate = (dateStr: string) => {
    if (!dateStr) return "-";

    const cleanDateStr = dateStr.replace(" T", "T");
    const d = new Date(cleanDateStr);

    if (isNaN(d.getTime())) return dateStr;

    return (
      d.toLocaleDateString("en-GB", { day: "2-digit", month: "short" }) + ", "
    );
  };

  return (
    <div className="relative inline-block" ref={popoverRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="p-1 text-[#0E3A7A] hover:bg-blue-50 rounded-full transition-colors"
      >
        <ListIcon />
      </button>

      {isOpen && (
        <div className="absolute right-0 z-50 w-60 mt-2 origin-top-right bg-white rounded-lg shadow-[0_4px_20px_rgba(0,0,0,0.15)] border border-gray-100 p-2">
          <div className="flex justify-between items-center mb-2">
            <h3 className="font-normal text-[14px] text-gray-900">
              Edit History
            </h3>
          </div>

          <div className="relative">
            <div className="space-y-4">
              {history.map((item, idx) => (
                <div key={idx} className="flex">
                  <div className="relative flex flex-col items-center mr-3">
                    <div className="w-2.5 h-2.5 bg-white border-2 border-[#D9D9D9] rounded-full z-10"></div>
                    {idx < history.length - 1 && (
                      <div className="absolute left-[5px] top-[10px] h-full w-[1px] bg-[#D9D9D9] z-0"></div>
                    )}
                  </div>

                  <div className="flex-1">
                    <div className="flex flex-wrap items-baseline gap-x-2">
                      <span className="font-normal text-black text-[12px]">
                        {item.role === "employee" ? "Field User" : item.role}
                      </span>
                      <span className="text-[11px] text-light font-light">
                        {formatDate(item.date || "")}
                        {formatTime(item.date || "")}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="font-normal text-black text-[12px]">
                        Added:
                      </span>
                      <span
                        className={`px-3 py-0.5 rounded text-center text-xs font-normal ${
                          item.status === "Completed" ||
                          item.status === "COMPLETED" ||
                          item.status === "APPROVED"
                            ? "bg-[#48952A] text-white"
                            : item.status === "Rejected"
                              ? "bg-[#FDF1CE] text-black"
                              : "bg-[#D9A300] text-white"
                        }`}
                      >
                        {item.status
                          ? item.status.charAt(0).toUpperCase() +
                            item.status.slice(1).toLowerCase()
                          : ""}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
              {history.length === 0 && (
                <div className="text-center text-gray-500 text-sm">
                  No history available
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default HistoryPopover;
