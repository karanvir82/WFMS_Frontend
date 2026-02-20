"use client";

import React, { useState } from "react";

import type { AttendanceRecord, StatusOption } from "../records/types/attendance.types";
import { TraingleDropdownIcon } from "@/components/Admin/svg/svg";

interface CustomStatusSelectProps {
  record: AttendanceRecord;
  currentStatus: number;
  dropdownEnabled: boolean;
  statusOptions: StatusOption[];
  getStatusDisplay: (statusCode: number) => string;
  getStatusClasses: (statusCode: number) => string;
  isStatusDisabled: (
    currentStatusCode: number,
    optionStatusCode: number,
    record: AttendanceRecord
  ) => boolean;
  onStatusSelect: (statusCode: number, statusName: string) => void;
}

const CustomStatusSelect: React.FC<CustomStatusSelectProps> = ({
  record,
  currentStatus,
  dropdownEnabled,
  statusOptions,
  getStatusDisplay,
  getStatusClasses,
  isStatusDisabled,
  onStatusSelect,
}) => {
  const [isOpen, setIsOpen] = useState(false);

  const handleSelect = (statusCode: number, statusName: string) => {
    onStatusSelect(statusCode, statusName);
    setIsOpen(false);
  };

  return (
    <div className="relative inline-block" onClick={(e) => e.stopPropagation()}>
      <button
        onClick={() => dropdownEnabled && setIsOpen(!isOpen)}
        disabled={!dropdownEnabled}
        className={`pl-2 pr-5 text-xs 2xl:text-sm font-medium rounded-full
          focus:outline-none transition-colors
          ${
            dropdownEnabled
              ? getStatusClasses(currentStatus)
              : "text-gray-400 border border-gray-400"
          }
          ${
            dropdownEnabled
              ? "bg-white hover:bg-gray-50 cursor-pointer"
              : "bg-gray-50 cursor-not-allowed"
          }
        `}
      >
        {getStatusDisplay(currentStatus)}
        <div className="absolute pl-1 right-1 top-1/2 -translate-y-1/2 pointer-events-none">
          <TraingleDropdownIcon
            className={`w-2 h-2 mt-0.5 ${
              !dropdownEnabled
                ? "text-gray-400"
                : getStatusClasses(currentStatus)
                    .replace("border", "")
                    .split(" ")[0]
            } border-none mr-1`}
          />
        </div>
      </button>

      {isOpen && dropdownEnabled && (
        <div className="absolute left-0 mt-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-md shadow-lg z-50 min-w-[120px]">
          {statusOptions.map((status) => (
            <div className="flex gap-[6px] items-center px-2" key={status.code}>
              <button
                onClick={() => handleSelect(status.code, status.name)}
                disabled={isStatusDisabled(currentStatus, status.code, record)}
                className={`w-full text-left text-xs 2xl:text-sm cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700 first:rounded-t-md last:rounded-b-md ${getStatusClasses(status.code)} ${
                  isStatusDisabled(currentStatus, status.code, record)
                    ? "opacity-50 cursor-not-allowed"
                    : ""
                } text-black font-light border-none`}
              >
                {status.name}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default CustomStatusSelect;
