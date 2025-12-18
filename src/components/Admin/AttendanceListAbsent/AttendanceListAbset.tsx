"use client";
import React, { useState, useMemo, useCallback } from "react";
import { useEmployeeAttendanceDetails } from "@/hooks/useSummary";
import Pagination from "@/components/TableComponent/pagination";
import { AttendanceRecord as ApiAttendanceRecord } from "@/types/Summarize";

// Helper function to get status text and color
const getStatusInfo = (status: number): { text: string; color: string } => {
  switch (status) {
    case 0:
      return { text: "ABSENT(NA)", color: "text-[#FF4646]" };
    case 1:
      return { text: "Present", color: "text-[#48952A]" };
    case 2:
      return { text: "Absent", color: "text-[#FF4646]" };
    case 3:
      return { text: "Leave", color: "text-[#E9AC12]" };
    case 4:
      return { text: "Idle", color: "text-[#E9AC12]" };
    case 5:
      return { text: "Holiday", color: "text-[#FF4646]" };
    case 6:
      return { text: "Week Off", color: "text-[#48952A]" };
    default:
      return { text: "Unknown", color: "text-gray-600" };
  }
};

// Format date from ISO string to DD-MM-YY
const formatDate = (isoDate: string): string => {
  const date = new Date(isoDate);
  return `${String(date.getDate()).padStart(2, "0")}-${String(
    date.getMonth() + 1
  ).padStart(2, "0")}-${String(date.getFullYear()).slice(-2)}`;
};

// Format time from ISO string to HH:MM AM/PM
const formatTime = (isoTime: string): string => {
  if (!isoTime || isoTime === "00:00:00") return "00:00";
  const date = new Date(isoTime);
  return date.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
};

// Interface for transformed record
interface TransformedAttendanceRecord {
  id: number;
  date: string;
  clockIn: string;
  clockOut: string;
  workingHours: string;
  status: { text: string; color: string };
  employeeName: string;
  employeeCode: string;
  originalData: ApiAttendanceRecord;
}

type SortField = "date" | "clockIn" | "clockOut" | "workingHours" | "status";

type SortDirection = "asc" | "desc";

interface AbsentListProps {
  employeeId?: number | null;
}

const AbsentList: React.FC<AbsentListProps> = ({ employeeId }) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [sortField, setSortField] = useState<SortField | null>(null);
  const [sortDirection, setSortDirection] = useState<SortDirection>("asc");
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [showColumnModal, setShowColumnModal] = useState(false);
  const [tempColumns, setTempColumns] = useState<SortField[]>([]);

  // Use the hook to fetch employee attendance details
  const {
    data: attendanceDetails,
    isLoading,
    isError,
    error,
  } = useEmployeeAttendanceDetails({
    employeeId: employeeId || 0,
    page: currentPage,
    limit: itemsPerPage,
  });

  // Transform API data to match your UI structure
  const attendanceRecords = useMemo(() => {
    if (!attendanceDetails?.data?.records) return [];

    return attendanceDetails.data.records.map((record: ApiAttendanceRecord) => {
      const statusInfo = getStatusInfo(record.status);

      return {
        id: record.id,
        date: formatDate(record.created_at),
        clockIn: formatTime(record.checkin.time),
        clockOut: formatTime(record.checkout.time),
        workingHours: record.work_hours || "00:00",
        status: statusInfo,
        employeeName: record.employee.name,
        employeeCode: record.employee.code,
        originalData: record,
      };
    });
  }, [attendanceDetails]);

  // Handle sorting
  const handleSort = useCallback(
    (field: SortField) => {
      const newDirection: SortDirection =
        sortField === field && sortDirection === "asc" ? "desc" : "asc";
      setSortField(field);
      setSortDirection(newDirection);
    },
    [sortField, sortDirection]
  );

  // Memoize sorted records
  const sortedRecords = useMemo(() => {
    if (!sortField) return attendanceRecords;

    const recordsToSort = [...attendanceRecords];

    return recordsToSort.sort((a, b) => {
      let aVal: string | number | Date = "";
      let bVal: string | number | Date = "";

      switch (sortField) {
        case "date":
          const parseDate = (dateStr: string) => {
            const [day, month, year] = dateStr.split("-");
            return new Date(`20${year}-${month}-${day}`);
          };
          aVal = parseDate(a.date);
          bVal = parseDate(b.date);
          break;
        case "clockIn":
          // Convert to 24-hour format for proper sorting
          const convertTo24Hour = (time12h: string) => {
            const [time, modifier] = time12h.split(" ");
            let [hours, minutes] = time.split(":");
            if (hours === "12") hours = "00";
            if (modifier === "PM")
              hours = String(parseInt(hours, 10) + 12).padStart(2, "0");
            return parseInt(hours + minutes, 10);
          };
          aVal = convertTo24Hour(a.clockIn);
          bVal = convertTo24Hour(b.clockIn);
          break;
        case "clockOut":
          const convertTo24HourOut = (time12h: string) => {
            const [time, modifier] = time12h.split(" ");
            let [hours, minutes] = time.split(":");
            if (hours === "12") hours = "00";
            if (modifier === "PM")
              hours = String(parseInt(hours, 10) + 12).padStart(2, "0");
            return parseInt(hours + minutes, 10);
          };
          aVal = convertTo24HourOut(a.clockOut);
          bVal = convertTo24HourOut(b.clockOut);
          break;
        case "workingHours":
          // Extract numeric value from "HH:MM" format
          const extractHours = (hoursStr: string) => {
            const [hours, minutes] = hoursStr.split(":").map(Number);
            return hours + minutes / 60;
          };
          aVal = extractHours(a.workingHours);
          bVal = extractHours(b.workingHours);
          break;
        case "status":
          aVal = a.status.text.toLowerCase();
          bVal = b.status.text.toLowerCase();
          break;
        default:
          aVal = "";
          bVal = "";
      }

      if (aVal < bVal) return sortDirection === "asc" ? -1 : 1;
      if (aVal > bVal) return sortDirection === "asc" ? 1 : -1;
      return 0;
    });
  }, [attendanceRecords, sortField, sortDirection]);

  const totalPages = attendanceDetails?.data?.total_pages || 1;
  const totalRecords = attendanceDetails?.data?.total_records || 0;
  const currentRecords = sortedRecords;

  const highlightMatch = (text: string) => {
    if (!searchQuery) return text;
    const regex = new RegExp(`(${searchQuery})`, "gi");
    return text.split(regex).map((part, i) =>
      regex.test(part) ? (
        <mark key={i} className="bg-yellow-200 text-black">
          {part}
        </mark>
      ) : (
        part
      )
    );
  };

  const allColumns: {
    key: SortField;
    label: string;
    render?: (record: TransformedAttendanceRecord) => React.ReactNode;
  }[] = [
    {
      key: "date",
      label: "Date",
      render: (r) => highlightMatch(r.date),
    },
    {
      key: "clockIn",
      label: "Clock In",
      render: (r) => highlightMatch(r.clockIn),
    },
    {
      key: "clockOut",
      label: "Clock Out",
      render: (r) => highlightMatch(r.clockOut),
    },
    {
      key: "workingHours",
      label: "Working Hours",
      render: (r) => highlightMatch(r.workingHours),
    },
    {
      key: "status",
      label: "Approval Status",
      render: (r) => (
        <span className={`font-medium ${r.status.color}`}>
          {highlightMatch(r.status.text)}
        </span>
      ),
    },
  ];

  const [selectedColumns, setSelectedColumns] = useState<SortField[]>([
    "date",
    "clockIn",
    "clockOut",
    "workingHours",
    "status",
  ]);

  // SortableHeader component
  const SortableHeader = useCallback(
    ({ field, children }: { field: SortField; children: React.ReactNode }) => {
      const isSorted = sortField === field;

      return (
        <th
          className="px-2 text-left text-sm 2xl:text-base font-normal text-[#2D2D2D] dark:text-[#e3e3e3] cursor-pointer"
          onClick={() => handleSort(field)}
        >
          <div className="flex items-center space-x-0.5">
            <span className="align-middle">{children}</span>
            <span className="flex items-center">
              {isSorted ? (
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="13"
                  height="13"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  className={`text-[#2d2d2d] hover:text-black text-[10px] font-medium 2xl:text-xs ${
                    sortDirection === "desc" ? "rotate-180" : ""
                  }`}
                >
                  <path d="M12 3v18M8 8l4-4 4 4M16 16l-4 4-4-4" />
                </svg>
              ) : (
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="13"
                  height="13"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  className="text-[#2d2d2d] hover:text-black text-[10px] font-medium 2xl:text-xs opacity-50"
                >
                  <path d="M12 3v18M8 8l4-4 4 4M16 16l-4 4-4-4" />
                </svg>
              )}
            </span>
          </div>
        </th>
      );
    },
    [handleSort, sortField, sortDirection]
  );

  // Loading state
  const ShimmerRow = () => (
    <tr>
      <td className="pl-2"></td>
      {selectedColumns.map((_, index) => (
        <td key={index} className="px-2 py-2">
          <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse w-1/2"></div>
        </td>
      ))}
      <td className="px-2"></td>
    </tr>
  );

  // Error state
  if (isError) {
    return (
      <div className="border border-[#f1f1f1] p-4 text-center text-red-600">
        Error loading attendance details: {error?.message}
      </div>
    );
  }

  // No employee selected state
  if (!employeeId) {
    return (
      <div className="border border-[#f1f1f1] p-8 text-center">
        <div className="flex flex-col items-center justify-center">
          <svg
            className="w-12 h-12 text-gray-400 mb-3"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
            />
          </svg>
          <p className="text-lg font-medium text-gray-700">
            Select an employee from the sidebar
          </p>
          <p className="text-sm text-gray-500 mt-1">
            Click on an employee name to view their attendance details
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="border border-[#f1f1f1] w-full ">
      <table className="w-full [&>thead>tr>th]:py-2 [&>tbody>tr>td]:py-2">
        <thead className="bg-[#Eaeaea]/60">
          <tr>
            <th className="px-2 text-left text-sm 2xl:text-base font-normal text-[#2D2D2D]">
              <button onClick={() => setShowColumnModal(true)}>
                <img
                  src="/images/icon/customize-icon.svg"
                  alt="customize-icon"
                  className="w-3.5 h-3.5 mx-auto"
                />
              </button>
            </th>
            {selectedColumns.map((colKey) => {
              const col = allColumns.find((c) => c.key === colKey);
              return (
                <SortableHeader key={colKey} field={colKey}>
                  {col?.label}
                </SortableHeader>
              );
            })}

            <th className="px-2 w-20 text-left text-sm 2xl:text-base font-normal text-[#2D2D2D] relative">
              <div className="flex items-center gap-1">
                <svg
                  onClick={() => setIsSearchOpen(!isSearchOpen)}
                  className="w-4 h-4 text-[#2D2D2D] cursor-pointer hover:text-gray-800"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z"
                    clipRule="evenodd"
                  />
                </svg>

                {isSearchOpen && (
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search..."
                    className="ml-1 px-2 py-0.5 text-sm border border-[#e3e3e3] rounded focus:outline-none"
                  />
                )}
              </div>
            </th>
          </tr>
        </thead>
        <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
          {isLoading ? (
            // Show shimmer when loading
            Array.from({ length: 5 }).map((_, index) => (
              <ShimmerRow key={index} />
            ))
          ) : currentRecords.length === 0 ? (
            <tr>
              <td
                colSpan={selectedColumns.length + 2}
                className="px-6 py-8 text-center text-gray-500 dark:text-gray-400"
              >
                <div className="flex flex-col items-center justify-center">
                  <svg
                    className="w-12 h-12 text-gray-400 mb-3"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                    />
                  </svg>
                  <p className="text-lg font-medium">
                    No attendance records found
                  </p>
                  <p className="text-sm text-gray-500 mt-1">
                    This employee has no attendance records for the selected
                    period
                  </p>
                </div>
              </td>
            </tr>
          ) : (
            currentRecords.map((record) => (
              <tr
                key={record.id}
                className="hover:bg-gray-50 dark:hover:bg-gray-700"
              >
                <td className="pl-2"></td>
                {selectedColumns.map((colKey) => {
                  const col = allColumns.find((c) => c.key === colKey);
                  return (
                    <td
                      key={colKey}
                      className="px-2 text-sm 2xl:text-base text-[#5c5c5c] font-normal"
                    >
                      {col?.render
                        ? col.render(record)
                        : (record as any)[colKey]}
                    </td>
                  );
                })}
                <td className="px-2"></td>
              </tr>
            ))
          )}
        </tbody>
      </table>

      {showColumnModal && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-40 z-50">
          <div className="bg-white rounded-lg shadow-lg w-[550px] h-[80vh] pt-4 flex flex-col">
            <div className="flex justify-between items-center mb-1 mx-4">
              <h2 className="text-[18px] text-[#1763D0] font-medium">
                Customize Columns
              </h2>
              <button
                className="text-[#A7A7A7] hover:text-gray-600 text-sm py-[2px] border border-[#e3e3e3] rounded px-2"
                onClick={() => setShowColumnModal(false)}
              >
                ✕
              </button>
            </div>

            <div className="h-px bg-[#e5edf9] mb-2"></div>

            <div className="flex gap-3 flex-1 overflow-y-auto mx-4">
              <div className="w-1/2">
                <h3 className="font-normal text-black mb-3 text-md">
                  Available Columns
                </h3>
                <div className="space-y-1 max-h-64 overflow-y-auto p-2">
                  {allColumns.map((col) => (
                    <label
                      key={col.key}
                      className="flex items-center space-x-2 text-[14px] text-black font-normal"
                    >
                      <input
                        type="checkbox"
                        checked={tempColumns.includes(col.key)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setTempColumns((prev) => [...prev, col.key]);
                          } else {
                            setTempColumns((prev) =>
                              prev.filter((c) => c !== col.key)
                            );
                          }
                        }}
                        className="border border-[#B5B5B5] shadow-[0px_4px_4px_0px_#BBBBBB]"
                      />
                      <span>{col.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="w-px bg-[#e5edf9]"></div>

              <div className="w-1/2">
                <h3 className="font-normal text-black text-[16px] mb-0">
                  Selected Columns
                </h3>
                <div className="text-[10px] text-black font-ligh mb-1.5 mt-[-6px]">
                  Drag to Reorder
                </div>
                <div className="space-y-1 max-h-64 overflow-y-auto">
                  {tempColumns.map((colKey, idx) => {
                    const col = allColumns.find((c) => c.key === colKey);
                    return (
                      <span
                        key={colKey}
                        className="flex w-fit gap-2 text-black border border-[#e3e3e3] font-normal text-[10px] items-center px-2 rounded-full cursor-move"
                        draggable
                        onDragStart={(e) => {
                          e.dataTransfer.effectAllowed = "move";
                          e.dataTransfer.setData("text/plain", idx.toString());
                        }}
                        onDragOver={(e) => {
                          e.preventDefault();
                          e.dataTransfer.dropEffect = "move";
                        }}
                        onDrop={(e) => {
                          e.preventDefault();
                          const fromIdx = Number(
                            e.dataTransfer.getData("text/plain")
                          );
                          const toIdx = idx;
                          if (fromIdx === toIdx) return;
                          setTempColumns((prev) => {
                            const updated = [...prev];
                            const [removed] = updated.splice(fromIdx, 1);
                            updated.splice(toIdx, 0, removed);
                            return updated;
                          });
                        }}
                      >
                        <span className="cursor-move">{col?.label}</span>
                        <button
                          onClick={() =>
                            setTempColumns((prev) =>
                              prev.filter((c) => c !== colKey)
                            )
                          }
                          className="text-[#A7A7A7] text-[8px]"
                        >
                          ✕
                        </button>
                      </span>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 mt-4 px-4 pb-2">
              <button
                className="px-4 py-1 text-sm font-medium text-black dark:text-gray-300 bg-white dark:bg-[#e5e5e5] border border-[#e3e3e3] dark:border-gray-600 rounded-md hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none focus:ring-offset-2 focus:ring-black transition-colors"
                onClick={() => setShowColumnModal(false)}
              >
                Cancel
              </button>
              <button
                className="px-4 py-1 text-sm font-medium text-white bg-[#1763D0] border border-transparent rounded-md hover:bg-[#1763D0] focus:outline-none focus:ring-offset-2 focus:ring-[#1763D0] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                onClick={() => {
                  setSelectedColumns(tempColumns);
                  setShowColumnModal(false);
                }}
              >
                Submit
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="border-t border-[#f1f1f1]">
        {currentRecords.length !== 0 && (
          <Pagination
            currentPage={currentPage}
            totalCount={totalRecords}
            pageSize={itemsPerPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
            onPageSizeChange={setItemsPerPage}
          />
        )}
      </div>
    </div>
  );
};

export default AbsentList;
