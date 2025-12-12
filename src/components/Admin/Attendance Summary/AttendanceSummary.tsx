"use client";
import Breadcrumbs from "@/components/Breadcrumbs/Breadcrumb";
import Pagination from "@/components/TableComponent/pagination";
import {
  AttendanceHref,
  attendanceLabel,
  SummarizeHref,
  SummarizeLabel,
} from "@/utils/breadCrumbsConstant";
import React, { useState, useEffect, useMemo, useCallback } from "react";
import { toast } from "sonner";
import Filter from "../ComponentPO/Filter";
import { useRouter } from "next/navigation";
import AbsentList from "../AttendanceListAbsent/AttendanceListAbset";

interface AttendanceRecord {
  id: number;
  circle: string;
  manager: string;
  employee: string;
  absent: string;
}

type SortField = "id" | "circle" | "manager" | "employee" | "absent";

type SortDirection = "asc" | "desc";

const SummarizeRecord: React.FC = () => {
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

  // New state for row selection
  const [selectedRow, setSelectedRow] = useState<AttendanceRecord | null>(null);
  const [showDetailView, setShowDetailView] = useState(false);

  // State for table columns when in detail view
  const [detailViewColumns, setDetailViewColumns] = useState<SortField[]>([
    "employee",
  ]);

  useEffect(() => {
    const mockData: AttendanceRecord[] = [
      {
        id: 1,
        circle: "Himachal Pradesh",
        manager: "Harpreet Singh",
        employee: "Akshay (19/25)",
        absent: "6 days",
      },
      {
        id: 2,
        circle: "Haryana",
        manager: "Jaspal Kumar",
        employee: "Akhil (0/25)",
        absent: "6 days",
      },
      {
        id: 3,
        circle: "Punjab",
        manager: "Rajiv Gupta",
        employee: "Jaspal (21/25)",
        absent: "4 days",
      },
      {
        id: 4,
        circle: "Chandigarh",
        manager: "Akhil",
        employee: "Aashish (21/25)",
        absent: "4 days",
      },
      {
        id: 5,
        circle: "Mumbai",
        manager: "Sanjeev Jain",
        employee: "Simar (24/25)",
        absent: "4 days",
      },
      {
        id: 6,
        circle: "Punjab",
        manager: "Rajiv Gupta",
        employee: "Samit (20/25)",
        absent: "5 days",
      },
      {
        id: 7,
        circle: "Chandigarh",
        manager: "Akhil",
        employee: "Amit (22/25)",
        absent: "13 days",
      },
      {
        id: 8,
        circle: "Haryana",
        manager: "Jaspal Kumar",
        employee: "Rohan (17/25)",
        absent: "8 days",
      },
    ];

    setAttendanceRecords(mockData);
  }, []);

  // Handle row click
  const handleRowClick = useCallback((record: AttendanceRecord) => {
    setSelectedRow(record);
    setShowDetailView(true);
  }, []);

  // Handle back to summary view
  const handleBackClick = useCallback(() => {
    setShowDetailView(false);
    setSelectedRow(null);
  }, []);

  // Handle sorting - same as AbsentList component
  const handleSort = useCallback(
    (field: SortField) => {
      const newDirection: SortDirection =
        sortField === field && sortDirection === "asc" ? "desc" : "asc";
      setSortField(field);
      setSortDirection(newDirection);
    },
    [sortField, sortDirection]
  );

  // Memoize sorted records - same pattern as AbsentList
  const sortedRecords = useMemo(() => {
    if (!sortField) return attendanceRecords;

    const recordsToSort = [...attendanceRecords];

    return recordsToSort.sort((a, b) => {
      let aVal: string | number = "";
      let bVal: string | number = "";

      // Map the field to the correct property
      switch (sortField) {
        case "id":
          aVal = a.id;
          bVal = b.id;
          break;
        case "circle":
          aVal = a.circle.toLowerCase();
          bVal = b.circle.toLowerCase();
          break;
        case "manager":
          aVal = a.manager.toLowerCase();
          bVal = b.manager.toLowerCase();
          break;
        case "employee":
          // Extract just the name part for sorting (before parentheses)
          const getNamePart = (employeeStr: string) => {
            const match = employeeStr.match(/^([^(]+)/);
            return match
              ? match[1].trim().toLowerCase()
              : employeeStr.toLowerCase();
          };
          aVal = getNamePart(a.employee);
          bVal = getNamePart(b.employee);
          break;
        case "absent":
          // Extract numeric value from "X days" format
          const extractDays = (daysStr: string) => {
            const match = daysStr.match(/(\d+)/);
            return match ? parseInt(match[1], 10) : 0;
          };
          aVal = extractDays(a.absent);
          bVal = extractDays(b.absent);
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

  const toggleAttendanceDropdown = () => {
    setIsAttendanceDropdownOpen(!isAttendanceDropdownOpen);
  };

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
    render?: (record: AttendanceRecord) => React.ReactNode;
  }[] = [
    {
      key: "id",
      label: "Sr.No",
      render: (r) => highlightMatch(r.id.toString()),
    },
    {
      key: "circle",
      label: "Circle",
      render: (r) => highlightMatch(r.circle),
    },
    {
      key: "manager",
      label: "Reported Manager",
      render: (r) => highlightMatch(r.manager),
    },
    {
      key: "employee",
      label: "Employee Name",
      render: (r) => {
        const employeeText = r.employee;
        const match = employeeText.match(/(.*?)(\(.*\))/);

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
        return highlightMatch(employeeText);
      },
    },
    {
      key: "absent",
      label: "Absent NA",
      render: (r) => (
        <span className="text-[#DF2100] font-medium">
          {highlightMatch(r.absent)}
        </span>
      ),
    },
  ];

  const [selectedColumns, setSelectedColumns] = useState<SortField[]>([
    "circle",
    "manager",
    "employee",
    "absent",
  ]);

  useEffect(() => {
    if (showColumnModal) {
      setTempColumns([...selectedColumns]);
    }
  }, [showColumnModal, selectedColumns]);

  // SortableHeader component - same as AbsentList
  const SortableHeader = useCallback(
    ({ field, children }: { field: SortField; children: React.ReactNode }) => {
      const isSorted = sortField === field;

      return (
        <th
          className="px-2 text-left text-sm 2xl:text-base font-normal text-[#2D2D2D] dark:text-[#e3e3e3]"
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
    [handleSort, sortField, sortDirection]
  );

  // Detail view component
  const DetailView = () => (
    <div className="flex gap-1">
      <div className="w-[200px] border border-[#f1f1f1]">
        <table className="w-full [&>thead>tr>th]:py-2 [&>tbody>tr>td]:py-2 ">
          <thead className="bg-[#Eaeaea]/60">
            <tr>
              <th className="px-2 text-left text-sm 2xl:text-base font-normal text-[#2D2D2D]">
                Employee Name
              </th>
            </tr>
          </thead>
          <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
            {currentRecords.map((record) => (
              <tr
                key={record.id}
                className={`hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer ${
                  selectedRow?.id === record.id
                    ? "bg-blue-50 dark:bg-blue-900/20"
                    : ""
                }`}
                onClick={() => handleRowClick(record)}
              >
                <td className="px-2 text-sm 2xl:text-base text-[#5c5c5c] font-normal">
                  {(() => {
                    const employeeText = record.employee;
                    const match = employeeText.match(/(.*?)(\(.*\))/);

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
                    return highlightMatch(employeeText);
                  })()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {/* Left side - AbsentList component */}
      <div className="w-full">
        <AbsentList />
      </div>
    </div>
  );

  return (
    <div className="container bg-white dark:bg-gray-900 pb-1.5">
      {/* Header */}
      <div className="flex justify-between items-center mb-1 mt-[-10px]">
        <div className="flex items-center space-x-2">
          <div className="relative status-dropdown">
            <button
              onClick={toggleAttendanceDropdown}
              className="flex items-center space-x-2 text-xl 2xl:text-2xl font-medium text-black dark:text-gray-100 hover:text-gray-700 dark:hover:text-gray-300"
            >
              <span>{SummarizeLabel}</span>
              {!showDetailView && (
                <svg
                  className={`w-4 h-4 black transform transition-transform ${
                    isAttendanceDropdownOpen ? "rotate-180" : ""
                  }`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M19 9l-7 7-7-7"
                  />
                </svg>
              )}
            </button>
            {isAttendanceDropdownOpen && !showDetailView && (
              <div className="absolute left-0 w-48 bg-white dark:bg-gray-800 rounded-md shadow-lg border border-[#e3e3e3] dark:border-[#e5e5e5] z-50">
                <div className="py-1">
                  <button
                    onClick={() => {
                      router.push("/admin/attendance");
                    }}
                    className={`w-full text-left px-4 py-1 text-base text-black hover:bg-gray-100 dark:hover:bg-gray-700`}
                  >
                    Attendance Record
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
        <div className="flex items-center space-x-1">
          <Breadcrumbs
            items={[
              { label: attendanceLabel, href: AttendanceHref },
              { label: SummarizeLabel, href: SummarizeHref },
            ]}
          />

          <button
            onClick={() =>
              toast.info("We're working on this feature. Available soon.")
            }
            className="px-2 py-0.5 gap-1 bg-[#F7AC25] hover:bg-[#E8993F] border border-[#F7AC25] text-white font-medium rounded-[3px] flex items-center text-sm"
          >
            <span>Mark Attendance</span>
            <span className="bg-white text-[8px] text-[#F7AC25] w-2.5 h-2.5 flex items-center justify-center rounded">
              +
            </span>
          </button>

          <div className="relative main-menu">
            <button className="px-1.5 py-1 flex bg-[#FAFAFA] items-center justify-center text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 border border-gray-300 dark:border-gray-600 rounded-[3px] hover:bg-gray-100 dark:hover:bg-gray-700">
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                <path d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Back button when in detail view */}
      {showDetailView && (
        <div className="mb-4">
          <button
            onClick={handleBackClick}
            className="flex items-center gap-1 text-sm text-[#1763D0] hover:text-[#0d4ea6]"
          >
            <svg
              className="w-5 h-5 text-black "
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M10 19l-7-7m0 0l7-7m-7 7h18"
              />
            </svg>
            Back to Summary
          </button>
        </div>
      )}

      {/* Only show Filter in summary view */}
      {!showDetailView && <Filter />}

      {/* Table Container */}
      {showDetailView ? (
        <DetailView />
      ) : (
        <div className="border border-[#f1f1f1]">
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
                    className="hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer"
                    onClick={() => handleRowClick(record)}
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
      )}
    </div>
  );
};

export default SummarizeRecord;
