"use client";
import Breadcrumbs from "@/components/Breadcrumbs/Breadcrumb";
import Pagination from "@/components/TableComponent/pagination";
import {
  reburismentHref,
  reimbursementLabel,
} from "@/utils/breadCrumbsConstant";
import React, { useState, useEffect, useMemo, useCallback } from "react";
import { useRouter } from "next/navigation";

export interface AttendanceRecord {
  id: number;
  date: string;
  employeeName: string;
  clockIn: string;
  clockOut: string;
  workingHours: string;
  status: string;
}

type SortField =
  | "date"
  | "employee_name"
  | "clock_in"
  | "clock_out"
  | "working_hours"
  | "status";

type SortDirection = "asc" | "desc";

const AbsentList: React.FC = () => {
  const [attendanceRecords, setAttendanceRecords] = useState<
    AttendanceRecord[]
  >([]);
  const router = useRouter();
  const [sortField, setSortField] = useState<SortField | null>(null);
  const [sortDirection, setSortDirection] = useState<SortDirection>("asc");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [isAttendanceDropdownOpen, setIsAttendanceDropdownOpen] =
    useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [showColumnModal, setShowColumnModal] = useState(false);
  const [tempColumns, setTempColumns] = useState<SortField[]>([]);

  // Mock employee data for the left sidebar
  const mockEmployees = [
    { id: 1, employeeName: "Akshay (19/25)" },
    { id: 2, employeeName: "Akhil (19/25)" },
    { id: 3, employeeName: "Jaspal (19/25)" },
    { id: 4, employeeName: "Aashish (19/25)" },
    { id: 5, employeeName: "Simar (19/25)" },
    { id: 6, employeeName: "Samit (19/25)" },
    { id: 7, employeeName: "Amit (19/25)" },
    { id: 8, employeeName: "Rohan (19/25)" },
    { id: 9, employeeName: "Akshay (19/25)" },
    { id: 10, employeeName: "Akhil (19/25)" },
    { id: 11, employeeName: "Jaspal (19/25)" },
    { id: 12, employeeName: "Aashish (19/25)" },
    { id: 13, employeeName: "Simar (19/25)" },
    { id: 14, employeeName: "Samit (19/25)" },
    { id: 15, employeeName: "Amit (19/25)" },
    { id: 16, employeeName: "Rohan (19/25)" },
  ];

  useEffect(() => {
    const mockData: AttendanceRecord[] = [
      {
        id: 1,
        date: "01-05-25",
        employeeName: "Akshay",
        clockIn: "09:30 AM",
        clockOut: "06:30 PM",
        workingHours: "9 Hours",
        status: "Present",
      },
      {
        id: 2,
        date: "02-05-25",
        employeeName: "Akshay",
        clockIn: "09:40 AM",
        clockOut: "07:00 PM",
        workingHours: "9 Hours",
        status: "Idle",
      },
      {
        id: 3,
        date: "05-05-25",
        employeeName: "Akshay",
        clockIn: "09:44 AM",
        clockOut: "00:00",
        workingHours: "00:00 Hours",
        status: "Absent",
      },
      {
        id: 4,
        date: "06-05-25",
        employeeName: "Akshay",
        clockIn: "09:30 AM",
        clockOut: "06:30 PM",
        workingHours: "9 Hours",
        status: "Present",
      },
      {
        id: 5,
        date: "01-05-25",
        employeeName: "Akshay",
        clockIn: "09:30 AM",
        clockOut: "06:30 PM",
        workingHours: "9 Hours",
        status: "ABSENT (NA)",
      },
      {
        id: 6,
        date: "02-05-25",
        employeeName: "Akshay",
        clockIn: "09:40 AM",
        clockOut: "07:00 PM",
        workingHours: "9 Hours",
        status: "Present",
      },
      {
        id: 7,
        date: "05-05-25",
        employeeName: "Akshay",
        clockIn: "09:44 AM",
        clockOut: "00:00",
        workingHours: "00:00 Hours",
        status: "Idle",
      },
      {
        id: 8,
        date: "06-05-25",
        employeeName: "Akshay",
        clockIn: "09:30 AM",
        clockOut: "06:30 PM",
        workingHours: "9 Hours",
        status: "Absent",
      },
      {
        id: 9,
        date: "06-05-25",
        employeeName: "Akshay",
        clockIn: "09:30 AM",
        clockOut: "06:30 PM",
        workingHours: "9 Hours",
        status: "Present",
      },
    ];

    setAttendanceRecords(mockData);
  }, []);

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

      // Map the field to the correct property
      switch (sortField) {
        case "date":
          // Parse date strings for proper sorting (DD-MM-YY format)
          const parseDate = (dateStr: string) => {
            const [day, month, year] = dateStr.split("-");
            return new Date(`20${year}-${month}-${day}`);
          };
          aVal = parseDate(a.date);
          bVal = parseDate(b.date);
          break;
        case "employee_name":
          aVal = a.employeeName.toLowerCase();
          bVal = b.employeeName.toLowerCase();
          break;
        case "clock_in":
          aVal = a.clockIn.toLowerCase();
          bVal = b.clockIn.toLowerCase();
          break;
        case "clock_out":
          aVal = a.clockOut.toLowerCase();
          bVal = b.clockOut.toLowerCase();
          break;
        case "working_hours":
          // Extract numeric value from working hours
          const extractHours = (hoursStr: string) => {
            const match = hoursStr.match(/(\d+(\.\d+)?)/);
            return match ? parseFloat(match[1]) : 0;
          };
          aVal = extractHours(a.workingHours);
          bVal = extractHours(b.workingHours);
          break;
        case "status":
          aVal = a.status.toLowerCase();
          bVal = b.status.toLowerCase();
          break;
        default:
          aVal = "";
          bVal = "";
      }

      // Handle sorting with direction
      if (aVal < bVal) return sortDirection === "asc" ? -1 : 1;
      if (aVal > bVal) return sortDirection === "asc" ? 1 : -1;
      return 0;
    });
  }, [attendanceRecords, sortField, sortDirection]);

  const totalPages = Math.ceil(sortedRecords.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = Math.min(startIndex + itemsPerPage, sortedRecords.length);
  const currentRecords = sortedRecords.slice(startIndex, endIndex);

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

  // Function to render employee name with blue parentheses
  const renderEmployeeName = (employeeName: string) => {
    const match = employeeName.match(/(.*?)(\(.*\))/);

    if (match) {
      return (
        <>
          {highlightMatch(match[1])}
          <span className="text-[#1763d0] font-medium">
            {highlightMatch(match[2])}
          </span>
        </>
      );
    }
    return highlightMatch(employeeName);
  };

  const allColumns: {
    key: SortField;
    label: string;
    render?: (record: AttendanceRecord) => React.ReactNode;
  }[] = [
    {
      key: "date",
      label: "Date",
      render: (r) => highlightMatch(r.date),
    },
    {
      key: "employee_name",
      label: "Employee Name",
      render: (r) => renderEmployeeName(r.employeeName),
    },
    {
      key: "clock_in",
      label: "Clock In",
      render: (r) => highlightMatch(r.clockIn),
    },
    {
      key: "clock_out",
      label: "Clock Out",
      render: (r) => highlightMatch(r.clockOut),
    },
    {
      key: "working_hours",
      label: "Working Hours",
      render: (r) => highlightMatch(r.workingHours),
    },
    {
      key: "status",
      label: "Approval Status",
      render: (r) => highlightMatch(r.status),
    },
  ];

  const [selectedColumns, setSelectedColumns] = useState<SortField[]>([
    "date",
    "clock_in",
    "clock_out",
    "employee_name",
    "working_hours",
    "status",
  ]);

  useEffect(() => {
    if (showColumnModal) {
      setTempColumns([...selectedColumns]);
    }
  }, [showColumnModal, selectedColumns]);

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

  return (
    <div>
      {/* Header */}

      {/* Left Sidebar - Employee Names */}

      {/* Main Table Container */}
      <div className="border border-[#f1f1f1] w-full">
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
                    <>
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search..."
                        className="ml-1 px-2 py-0.5 text-sm border border-[#e3e3e3] rounded focus:outline-none"
                      />
                    </>
                  )}
                </div>
              </th>
            </tr>
          </thead>
          <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
            {currentRecords.length === 0 ? (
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
                            e.dataTransfer.setData(
                              "text/plain",
                              idx.toString()
                            );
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
              totalCount={sortedRecords.length}
              pageSize={itemsPerPage}
              totalPages={totalPages}
              onPageChange={setCurrentPage}
              onPageSizeChange={setItemsPerPage}
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default AbsentList;
