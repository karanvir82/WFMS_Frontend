import React, { useCallback, useMemo, useState } from "react";

import Pagination from "@/components/TableComponent/pagination";
import TableSearch from "@/components/common/TableSearch";
import { CustomizeColumnsModal } from "@/components/common/CustomizeColumn";
import {
  defaultSummaryColumns,
  summaryColumns,
} from "@/features/attendance/summary/constants/summary.constants";
import { useAttendanceSummarySorting } from "@/features/attendance/summary/hooks/useAttendanceSummarySorting";
import { useSummaryTableColumns } from "@/features/attendance/summary/hooks/useSummaryTableColumns";
import SummaryTableShimmerRow from "@/features/attendance/summary/components/SummaryTableShimmerRow";
import type {
  AttendanceSummaryRecord,
  SummaryTableProps,
  SummarySortDirection,
  SummarySortField,
} from "@/features/attendance/summary/types/summary.types";

const SummaryTable: React.FC<SummaryTableProps> = ({
  records,
  isLoading,
  onRowClick,
  showDetailView,
  currentPage,
  totalCount,
  itemsPerPage,
  totalPages,
  onPageChange,
  onPageSizeChange,
}) => {
  const [selectedColumns, setSelectedColumns] = useState<SummarySortField[]>(
    defaultSummaryColumns
  );
  const [showColumnModal, setShowColumnModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortField, setSortField] = useState<SummarySortField | null>(null);
  const [sortDirection, setSortDirection] = useState<SummarySortDirection>(
    "asc"
  );
  const [selectedRowId, setSelectedRowId] = useState<number | null>(null);

  const handleSort = useCallback(
    (field: SummarySortField) => {
      const newDirection: SummarySortDirection =
        sortField === field && sortDirection === "asc" ? "desc" : "asc";
      setSortField(field);
      setSortDirection(newDirection);
    },
    [sortField, sortDirection]
  );

  const sortedRecords = useAttendanceSummarySorting({
    records,
    sortField,
    sortDirection,
  });

  const currentRecords = useMemo(() => sortedRecords, [sortedRecords]);
  const { columnByKey } = useSummaryTableColumns(searchQuery);

  const SortableHeader = useCallback(
    ({
      field,
      children,
    }: {
      field: SummarySortField;
      children: React.ReactNode;
    }) => {
      return (
        <th
          className={`px-2 text-left text-sm 2xl:text-base font-normal text-[#2D2D2D] dark:text-[#e3e3e3] ${
            showDetailView && field !== "employee" ? "hidden" : ""
          }`}
          onClick={() => handleSort(field)}
        >
          <div className="flex cursor-pointer items-center space-x-0.5">
            <span className="align-middle">{children}</span>
            <span className="flex items-center">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="13"
                height="13"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                className="text-[#2d2d2d] hover:text-black text-[10px] font-medium 2xl:text-xs"
              >
                <path d="M12 3v18M8 8l4-4 4 4M16 16l-4 4-4-4" />
              </svg>
            </span>
          </div>
        </th>
      );
    },
    [handleSort, showDetailView]
  );

  return (
    <div className="border border-[#f1f1f1]">
      <table className="w-full [&>thead>tr>th]:py-2 [&>tbody>tr>td]:py-2">
        <thead className="bg-[#Eaeaea]/60">
          <tr>
            <th className="px-2 text-left text-sm 2xl:text-base font-normal text-[#2D2D2D]">
              {!showDetailView && (
                <button onClick={() => setShowColumnModal(true)}>
                  <img
                    src="/images/icon/customize-icon.svg"
                    alt="customize-icon"
                    className="w-3.5 h-3.5 mx-auto"
                  />
                </button>
              )}
            </th>
            {selectedColumns.map((colKey) => {
              const col = columnByKey.get(colKey);
              return (
                <SortableHeader key={colKey} field={colKey}>
                  {col?.label}
                </SortableHeader>
              );
            })}

            {!showDetailView && (
              <th className="px-2 w-20 text-left text-sm 2xl:text-base font-normal text-[#2D2D2D] relative">
                <div className="flex items-center gap-1">
                  <TableSearch
                    placeholder="Search..."
                    onSearch={setSearchQuery}
                    debounceDelay={300}
                  />
                </div>
              </th>
            )}
          </tr>
        </thead>
        <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
          {isLoading ? (
            Array.from({ length: 10 }).map((_, index) => (
              <SummaryTableShimmerRow key={index} />
            ))
          ) : currentRecords.length === 0 ? (
            <tr>
              <td
                colSpan={selectedColumns.length + 2}
                className="px-6 py-8 text-center text-gray-500 dark:text-gray-400"
              >
                <div className="flex flex-col items-center justify-center">
                  <p className="text-lg font-medium">No records found</p>
                </div>
              </td>
            </tr>
          ) : (
            currentRecords.map((record) => (
              <tr
                key={record.id}
                onClick={() => {
                  setSelectedRowId(record.id);
                  onRowClick(record);
                }}
                className={`cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700 ${
                  selectedRowId === record.id
                    ? "bg-blue-50 dark:bg-blue-900/20"
                    : ""
                }`}
              >
                <td className="pl-2"></td>
                {selectedColumns.map((colKey) => {
                  const col = columnByKey.get(colKey);
                  return (
                    <td
                      key={colKey}
                      className={`px-2 text-sm 2xl:text-base  font-normal ${
                        showDetailView && colKey !== "employee" ? "hidden" : ""
                      } ${
                        selectedRowId === record.id
                          ? "text-[#1763D0]"
                          : "text-[#5c5c5c]"
                      }`}
                    >
                      {col?.render
                        ? col.render(record)
                        : (record as AttendanceSummaryRecord)[colKey]}
                    </td>
                  );
                })}
                {!showDetailView && <td className="px-2"></td>}
              </tr>
            ))
          )}
        </tbody>
      </table>

      <CustomizeColumnsModal
        isOpen={showColumnModal}
        onClose={() => setShowColumnModal(false)}
        columns={summaryColumns}
        selectedColumns={selectedColumns}
        onSave={setSelectedColumns}
      />

      <div className="border-t border-[#f1f1f1]">
        {currentRecords.length !== 0 && (
          <Pagination
            currentPage={currentPage}
            totalCount={totalCount}
            pageSize={itemsPerPage}
            totalPages={totalPages}
            onPageChange={onPageChange}
            onPageSizeChange={onPageSizeChange}
          />
        )}
      </div>
    </div>
  );
};

export default SummaryTable;
