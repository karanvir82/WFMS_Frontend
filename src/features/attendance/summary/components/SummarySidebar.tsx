import React, { useEffect, useMemo, useState } from "react";

import type { SummarySidebarProps } from "@/features/attendance/summary/types/summary.types";

const SummarySidebar: React.FC<SummarySidebarProps> = ({
  employees,
  isLoading,
  selectedEmployeeId,
  onSelectEmployee,
}) => {
  const maxVisible = 20;
  const [visibleCount, setVisibleCount] = useState(maxVisible);

  useEffect(() => {
    setVisibleCount(maxVisible);
  }, [employees]);

  const visibleEmployees = useMemo(
    () => employees.slice(0, visibleCount),
    [employees, visibleCount]
  );
  const showLoadMore = employees.length > maxVisible;
  const canLoadMore = visibleCount < employees.length;

  const listMaxHeight = maxVisible * 40;

  return (
    <div className="w-[200px] flex-shrink-0 border border-[#f1f1f1]">
      <table className="w-full [&>thead>tr>th]:py-2">
        <thead className="bg-[#Eaeaea]/60">
          <tr>
            <th className="px-2 text-left text-sm 2xl:text-base font-normal text-[#2D2D2D]">
              Employee Name
            </th>
          </tr>
        </thead>
      </table>

      <div
        className="bg-white dark:bg-gray-800 overflow-y-auto"
        style={{ maxHeight: listMaxHeight }}
      >
        <table className="w-full [&>tbody>tr>td]:py-2">
          <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
            {isLoading ? (
              <tr>
                <td className="px-2 py-4 text-sm text-gray-500">
                  Loading employees...
                </td>
              </tr>
            ) : employees.length === 0 ? (
              <tr>
                <td className="px-2 py-4 text-sm text-gray-500">
                  No employees found
                </td>
              </tr>
            ) : (
              visibleEmployees.map((record) => {
                const isSelected =
                  selectedEmployeeId === record.originalData.employee_id;

                return (
                  <tr
                    key={record.id}
                    className={`hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer ${
                      isSelected
                        ? "bg-blue-50 text-[#1763D0] dark:bg-blue-900/20"
                        : ""
                    }`}
                    onClick={() => onSelectEmployee(record.originalData)}
                  >
                    <td
                      className={`px-2 text-sm 2xl:text-base font-normal ${
                        isSelected ? "text-[#1763D0]" : "text-[#5c5c5c]"
                      }`}
                    >
                      {record.employee}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {!isLoading && showLoadMore && (
        <div className="border-t border-[#f1f1f1] bg-white dark:bg-gray-800 px-2 py-2">
          <button
            type="button"
            onClick={() => setVisibleCount((prev) => prev + maxVisible)}
            className="w-full rounded border border-gray-300 bg-[#fafafa] px-2 py-1 text-sm text-gray-700 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-60"
            disabled={!canLoadMore}
          >
            Load more
          </button>
        </div>
      )}
    </div>
  );
};

export default SummarySidebar;
