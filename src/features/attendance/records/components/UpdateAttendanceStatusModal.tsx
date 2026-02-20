"use client";

import React from "react";

import { Button } from "@/components/Admin/ui/button";
import CustomStatusSelect from "@/features/attendance/records/components/CustomStatusSelect";
import type {
  AttendanceRecord,
  StatusOption,
  UpdateAttendanceStatusModalProps,
} from "@/features/attendance/records/types/attendance.types";

const UpdateAttendanceStatusModal: React.FC<UpdateAttendanceStatusModalProps> = ({
  isOpen,
  isEditMode,
  selectedRecord,
  selectedStatus,
  statusOptions,
  getStatusCodeFromName,
  getStatusClasses,
  getStatusDisplay,
  isStatusDisabled,
  onStatusSelect,
  remarks,
  onRemarkChange,
  onSubmit,
  onCancel,
}) => {
  if (!isOpen || !selectedRecord) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
      <div className="bg-white rounded-lg w-96">
        <h2 className="text-lg px-3 py-2 font-medium text-white mb-3 border-b border-stroke bg-gradient-to-r from-[#196ADF] to-[#0E3A79]">
          Update Attendance Status
        </h2>

        <div className="mb-4 px-3">
          <div className="flex gap-3">
            <div className="text-sm text-black font-medium mb-2">Employee:</div>
            <div className="text-sm text-[#636363] font-normal">
              {selectedRecord.employee_name}
            </div>
          </div>
          <div className="flex gap-[45px]">
            <div className="text-sm text-[#1763D0] font-normal mb-2">Date:</div>
            <div className="text-sm text-[#636363] font-normal">
              {selectedRecord.date}
            </div>
          </div>
          <div className="border-b h-[1px] border-[#EBEBEB]"></div>

          <div className="flex gap-10 mt-5">
            <div className="text-sm text-black font-normal mb-2">New Status:</div>
            <div className="text-sm text-[#636363] font-normal">
              {isEditMode ? (
                <CustomStatusSelect
                  record={selectedRecord}
                  currentStatus={getStatusCodeFromName(selectedStatus)}
                  dropdownEnabled={true}
                  statusOptions={statusOptions}
                  getStatusDisplay={getStatusDisplay}
                  getStatusClasses={getStatusClasses}
                  isStatusDisabled={isStatusDisabled}
                  onStatusSelect={onStatusSelect}
                />
              ) : (
                <span
                  className={`px-2 text-sm font-medium rounded-full inline-block ${getStatusClasses(
                    getStatusCodeFromName(selectedStatus)
                  )}`}
                >
                  {selectedStatus}
                </span>
              )}
            </div>
          </div>

          <div className="flex gap-[58px] mt-3">
            <div className="text-sm text-black font-normal mb-2">Remarks</div>
            <div className="w-full">
              <textarea
                className="w-full border font-normal border-[#e3e3e3] rounded p-2 text-sm placeholder:text-[#b1b1b1] focus:ring-1 focus:ring-blue-400 focus:outline-none"
                placeholder="Enter remarks..."
                rows={2}
                value={remarks[selectedRecord.id] || ""}
                onChange={(e) =>
                  onRemarkChange(selectedRecord.id, e.target.value)
                }
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end space-x-2 px-3 py-2 mt-[60px] bg-[#F3F3F3]">
          <Button variant="secondary" size="sm" onClick={onSubmit}>
            SUBMIT
          </Button>
          <Button variant="outline" size="sm" onClick={onCancel}>
            CANCEL
          </Button>
        </div>
      </div>
    </div>
  );
};

export default UpdateAttendanceStatusModal;
