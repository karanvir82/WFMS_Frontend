"use client";

import React from "react";
import { Loader2 } from "lucide-react";

import { DropdownHeaderIcon } from "@/components/Admin/svg/svg";
import type { ApprovalDropdownProps } from "@/features/attendance/details/types/AttendanceDetailComponents.types";

const ApprovalDropdown: React.FC<ApprovalDropdownProps> = ({
  isOpen,
  selected,
  options,
  isEnabled,
  selectedClassName,
  onToggle,
  onSelect,
  isModalOpen,
  selectedStatusName,
  selectedStatusClassName,
  remarks,
  onRemarksChange,
  onSubmit,
  onCancel,
  isSubmitting,
  userName,
  selectedDate,
}) => {
  return (
    <>
      <div className="relative inline-block text-left">
        <button
          onClick={onToggle}
          disabled={!isEnabled}
          className={`flex items-center justify-between w-[120px] px-2 text-[12px] font-normal text-white rounded-lg transition-colors shadow-sm ${selectedClassName} ${!isEnabled ? "opacity-50 cursor-not-allowed" : ""}`}
        >
          <span>{selected}</span>
          <DropdownHeaderIcon
            className={`w-3 h-3 ml-2 transition-transform duration-200 ${isOpen ? "rotate-180" : ""} ${!isEnabled ? "opacity-50" : ""}`}
          />
        </button>

        {isOpen && isEnabled && (
          <div className="absolute right-0 z-50 mt-1 w-[120px] bg-white rounded-lg shadow-lg border border-gray-100 py-1 overflow-hidden animate-in fade-in zoom-in-95 duration-100">
            {options.map((opt) => (
              <button
                key={opt}
                onClick={() => onSelect(opt)}
                className="block w-full text-left px-2 text-[12px] text-gray-700 hover:bg-gray-50 hover:text-black transition-colors"
              >
                {opt}
              </button>
            ))}
          </div>
        )}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
          <div className="bg-white rounded-lg w-96">
            <h2 className="text-lg px-3 py-2 font-medium text-white mb-3 border-b border-stroke bg-gradient-to-r from-[#196ADF] to-[#0E3A79]">
              Update Attendance Status
            </h2>

            <div className="mb-4 px-3">
              <div className="flex gap-3 mb-2">
                <div className="text-sm text-black font-medium">Employee:</div>
                <div className="text-sm text-[#636363] font-normal">
                  {userName}
                </div>
              </div>
              <div className="flex gap-[45px] mb-2">
                <div className="text-sm text-[#1763D0] font-normal">Date:</div>
                <div className="text-sm text-[#636363] font-normal">
                  {selectedDate}
                </div>
              </div>
              <div className="border-b h-[1px] border-[#EBEBEB] mb-4"></div>

              <div className="flex gap-10 mb-4">
                <div className="text-sm text-black font-normal">New Status:</div>
                <div className="text-sm text-[#636363] font-normal">
                  <span
                    className={`px-2 py-1 text-sm font-medium rounded-full inline-block ${selectedStatusClassName}`}
                  >
                    {selectedStatusName}
                  </span>
                </div>
              </div>

              <div className="flex gap-[58px]">
                <div className="text-sm text-black font-normal">Remarks</div>
                <div className="w-full">
                  <textarea
                    className="w-full border font-normal border-[#e3e3e3] rounded p-2 text-sm placeholder:text-[#b1b1b1] focus:ring-1 focus:ring-blue-400 focus:outline-none"
                    placeholder="Enter remarks..."
                    rows={3}
                    value={remarks}
                    onChange={(e) => onRemarksChange(e.target.value)}
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end space-x-2 px-3 py-2 mt-4 bg-[#F3F3F3]">
              <button
                onClick={onSubmit}
                disabled={isSubmitting}
                className="px-4 py-1 text-sm font-medium text-white bg-[#1763D0] border border-transparent rounded-md hover:bg-[#1763D0] focus:outline-none focus:ring-offset-2 focus:ring-[#1763D0] disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="animate-spin mr-2" size={16} />
                    Updating...
                  </>
                ) : (
                  "SUBMIT"
                )}
              </button>
              <button
                onClick={onCancel}
                disabled={isSubmitting}
                className="px-4 py-1 text-sm font-medium text-black bg-white border border-[#e3e3e3] rounded-md hover:bg-gray-50 focus:outline-none focus:ring-offset-2 focus:ring-black transition-colors"
              >
                CANCEL
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default ApprovalDropdown;
