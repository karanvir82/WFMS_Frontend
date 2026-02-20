"use client";

import React from "react";

import HistoryPopover from "@/features/attendance/details/components/HistoryPopover";
import SliderToggle from "@/features/attendance/details/components/SliderToggle";
import type { TypeActivityTableProps } from "@/features/attendance/details/types/AttendanceDetailComponents.types";

const TypeActivityTable: React.FC<TypeActivityTableProps> = ({
  rows,
  checkedRows,
  isHeaderChecked,
  isHeaderDisabled,
  onHeaderCheck,
  onRowCheck,
  onTypeStatusChange,
  onTypeRemarksChange,
  typeRemarks,
  isActionLoading,
  isPM,
  isDH,
  isHR,
}) => {
  const getStatusText = (status: number | undefined | null) => {
    if (status === 0) return "Pending";
    if (status === 1) return "Approved";
    if (status === 2) return "Rejected";
    return "Pending";
  };

  return (
    <table className="w-full [&>thead>tr>th]:py-2 [&>tbody>tr>td]:py-2 mx-1 border border-[#E5EDF9] ">
      <thead className=" border-b border-[#E5EDF9]">
        <tr>
          <th className="px-2 text-center text-[15.71px] font-semiBold text-[#071C50] ">
            {(isPM || isDH || isHR) && (
              <input
                type="checkbox"
                checked={isHeaderChecked}
                onChange={(e) => onHeaderCheck(e.target.checked)}
                aria-label="Select all rows"
                disabled={isHeaderDisabled}
                aria-disabled={isHeaderDisabled}
              />
            )}
          </th>
          <th className="px-2 text-center text-[15.71px] font-semiBold text-[#071C50] ">
            Sr.No.
          </th>
          <th className="px-2 text-center text-[15.71px] font-semiBold text-[#071C50]">
            Type
          </th>
          <th className="px-2 text-center text-[15.71px] font-semiBold text-[#071C50]">
            Activity
          </th>
          <th className="px-2 text-center text-[15.71px] font-semiBold text-[#071C50]">
            Status
          </th>
          <th className="px-2 text-center text-[15.71px] font-semiBold text-[#071C50]">
            Remarks
          </th>
          <th className="px-2 text-center text-[15.71px] font-semiBold text-[#071C50]">
            PM Status
          </th>
          <th className="px-2 text-center text-[15.71px] font-semiBold text-[#071C50]">
            PM Remarks
          </th>
          <th className="px-2 text-center text-[15.71px] font-semiBold text-[#071C50]">
            DH Status
          </th>
          <th className="px-2 text-center text-[15.71px] font-semiBold text-[#071C50]">
            DH Remarks
          </th>
          <th className="px-2 text-center text-[15.71px] font-semiBold text-[#071C50]">
            View Edit History
          </th>
        </tr>
      </thead>
      <tbody>
        {rows.length > 0 ? (
          rows.map((row, index) => (
            <tr
              key={row.id}
              className="bg-white border-b border-[#E5EDF9] hover:bg-gray-50 text-xs transition-colors duration-200"
            >
              <td className="px-2 py-3 text-center">
                {row.showCheckbox && (
                  <input
                    type="checkbox"
                    className={`rounded border-gray-300 text-blue-600 focus:ring-blue-500 ${
                      row.isCheckboxDisabled
                        ? "cursor-not-allowed opacity-50"
                        : ""
                    }`}
                    checked={checkedRows.includes(row.id)}
                    onChange={(e) => onRowCheck(row.id, e.target.checked)}
                    disabled={row.isCheckboxDisabled}
                    aria-label={`Select row ${index + 1}`}
                    aria-disabled={row.isCheckboxDisabled}
                  />
                )}
              </td>
              <td className="px-2 py-3 text-center text-[14px] text-[#000000] font-semibold">
                {row.index + 1}
              </td>
              <td className="px-2 py-3 text-center text-[14px] text-[#071C50] font-normal opacity-50">
                {row.name}
              </td>
              <td className="px-2 py-3 text-center text-[14px] text-[#071C50] font-normal opacity-50 max-w-[200px]">
                {row.activities}
              </td>

              <td className="px-1 py-2 text-center">
                <div className="flex justify-center">
                  {row.statusCode === 3 ? (
                    <span className="text-[14px] font-normal text-[#E9AC12]">
                      Pending
                    </span>
                  ) : row.statusCode === 5 ? (
                    <span className="text-[14px] font-normal text-[#48952A]">
                      Completed
                    </span>
                  ) : (
                    <span className="text-[14px] font-normal text-gray-500">
                      Work yet to start
                    </span>
                  )}
                </div>
              </td>
              <td className="px-2 py-3 text-center text-[14px] text-[#071C50] font-normal opacity-50">
                {row.employeeRemarks}
              </td>

              <td className="px-2 py-3 text-center">
                <div className="flex justify-center items-center">
                  {row.showPmSlider ? (
                    <SliderToggle
                      value={row.pmSliderValue}
                      onChange={() => undefined}
                      onStatusChange={onTypeStatusChange}
                      typeId={row.id}
                      onRemarksChange={onTypeRemarksChange}
                      currentRemarks={typeRemarks[row.id] || ""}
                      disabled={checkedRows.length > 0 || isActionLoading}
                    />
                  ) : (
                    <span
                      className={`text-[14px] font-medium ${
                        row.pmStatus === 1
                          ? "text-[#57A566]"
                          : row.pmStatus === 2
                            ? "text-[#E74242]"
                            : "text-gray-500"
                      }`}
                    >
                      {getStatusText(row.pmStatus)}
                    </span>
                  )}
                </div>
              </td>

              <td className="px-2 py-3 text-center text-[14px] text-[#000000] font-normal">
                {row.showPmSlider ? (
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="Enter remarks..."
                      value={typeRemarks[row.id] || ""}
                      onChange={(e) =>
                        onTypeRemarksChange(row.id, e.target.value)
                      }
                      className="w-full px-0 py-1.5 text-xs bg-transparent focus:outline-none border-0 border-b border-gray-300 focus:border-blue-500 transition-colors"
                    />
                    <div className="absolute bottom-0 left-0 w-0 h-0.5 bg-blue-500 transition-all duration-300 group-focus-within:w-full"></div>
                  </div>
                ) : (
                  <span className="text-[#071C50] font-normal opacity-50">
                    {row.pmRemarks}
                  </span>
                )}
              </td>

              <td className="px-2 py-3 text-center">
                <div className="flex justify-center items-center">
                  {row.showDhSlider ? (
                    <SliderToggle
                      value={row.dhSliderValue}
                      onChange={() => undefined}
                      onStatusChange={onTypeStatusChange}
                      typeId={row.id}
                      onRemarksChange={onTypeRemarksChange}
                      currentRemarks={typeRemarks[row.id] || ""}
                      disabled={checkedRows.length > 0 || isActionLoading}
                    />
                  ) : (
                    <span
                      className={`text-[14px] font-medium ${
                        row.dhStatus === 1
                          ? "text-[#57A566]"
                          : row.dhStatus === 2
                            ? "text-[#E74242]"
                            : "text-gray-500"
                      }`}
                    >
                      {getStatusText(row.dhStatus)}
                    </span>
                  )}
                </div>
              </td>

              <td className="px-2 py-3 text-center text-[14px] text-[#000000] font-normal">
                {row.showDhSlider ? (
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="Enter remarks..."
                      value={typeRemarks[row.id] || ""}
                      onChange={(e) =>
                        onTypeRemarksChange(row.id, e.target.value)
                      }
                      className="w-full px-0 py-1.5 text-xs bg-transparent focus:outline-none border-0 border-b border-gray-300 focus:border-blue-500 transition-colors"
                    />
                    <div className="absolute bottom-0 left-0 w-0 h-0.5 bg-blue-500 transition-all duration-300 group-focus-within:w-full"></div>
                  </div>
                ) : (
                  <span className="text-[#071C50] font-normal opacity-50">
                    {row.dhRemarks}
                  </span>
                )}
              </td>

              <td className="px-2 py-3 text-center relative">
                <HistoryPopover history={row.history} />
              </td>
            </tr>
          ))
        ) : (
          <tr>
            <td
              colSpan={11}
              className="text-center text-blue-light-8 opacity-60 text-sm py-6"
            >
              No work progress data available
            </td>
          </tr>
        )}
      </tbody>
    </table>
  );
};

export default TypeActivityTable;
