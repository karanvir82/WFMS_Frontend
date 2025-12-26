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
import { useRouter } from "next/navigation";
import AbsentList from "../AttendanceListAbsent/AttendanceListAbset";
import {
  useAttendanceSummary,
  useEmployeeAttendanceCount,
} from "@/hooks/useSummary";
import { EmployeeAttendanceCount } from "@/types/Summarize";
import Filter from "@/components/common/Filter";
import ExportAttendanceModal from "@/components/Attendance/ExportAttendanceModal";

interface AttendanceRecord {
  id: number;
  circle: string;
  manager: string;
  employee: string;
  absent: string;
  originalData?: any;
}

type SortField = "id" | "circle" | "manager" | "employee" | "absent";

type SortDirection = "asc" | "desc";

const SummarizeRecord: React.FC = () => {
  // Export modal state
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  // Filters state (date, from, to, keyword)
  const [filters, setFilters] = useState<{ date_filter?: string; from_date?: string; to_date?: string; keyword?: string }>({});
  // Export handler for summary (matches Attendance Landing logic)
  const { getAttendanceSummary } = require("@/lib/api/summary/summaryApi");
  const handleConfirmExport = async ({ from_date, to_date, file_type }: { from_date: string; to_date: string; file_type: "csv" | "xls" }) => {
    try {
      // Use the API function instead of fetch
      const response = await getAttendanceSummary({
        page: 1,
        limit: 10000,
        is_all: true,
        is_export: true,
        from_date,
        to_date,
      });
      const records = response?.data?.records || [];
      if (!records.length) {
        toast.error("No data found");
        return;
      }

      const exportFields = [
        { label: "Employee Name", get: (r: any) => r.employee_name || "N/A" },
        { label: "Circle", get: (r: any) => r.circle || "N/A" },
        { label: "Reporting Manager", get: (r: any) => (r.reporting_manager?.name ? r.reporting_manager.name : "N/A") },
        { label: "Total Working Days", get: (r: any) => (r.total_working_days !== undefined && r.total_working_days !== null && r.total_working_days !== "" ? r.total_working_days : "N/A") },
        { label: "Present Days", get: (r: any) => (r.days_present !== undefined && r.days_present !== null && r.days_present !== "" ? r.days_present : "N/A") },
        { label: "Absent Days", get: (r: any) => (r.days_absent !== undefined && r.days_absent !== null && r.days_absent !== "" ? r.days_absent : "N/A") },
      ];

      if (file_type === "csv") {
        const headers = exportFields.map(f => f.label);
        const rows = records.map((r: any) =>
          exportFields.map(f => {
            let value = f.get(r);
            if (value === undefined || value === null || value === "") value = "N/A";
            return `"${String(value).replace(/"/g, '""')}"`;
          }).join(",")
        );
        const csv = [headers.join(","), ...rows].join("\n");
        const blob = new Blob([csv], { type: "text/csv" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "attendance-summary.csv";
        a.click();
        URL.revokeObjectURL(url);
      } else {
        // XLS (simple HTML table approach)
        let table = "<table><tr>";
        exportFields.forEach(f => (table += `<th>${f.label}</th>`));
        table += "</tr>";
        records.forEach((r: any) => {
          table += "<tr>";
          exportFields.forEach(f => {
            let value = f.get(r);
            if (value === undefined || value === null || value === "") value = "N/A";
            table += `<td>${value}</td>`;
          });
          table += "</tr>";
        });
        table += "</table>";
        const blob = new Blob([table], { type: "application/vnd.ms-excel" });
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = "attendance-summary.xls";
        a.click();
      }
      toast.success("Exported successfully");
      setIsExportModalOpen(false);
    } catch (err) {
      toast.error("Export failed");
    }
  };
  const router = useRouter();
  const [sortField, setSortField] = useState<SortField | null>(null);
  const [sortDirection, setSortDirection] = useState<SortDirection>("asc");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const [isAttendanceDropdownOpen, setIsAttendanceDropdownOpen] =
    useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [showColumnModal, setShowColumnModal] = useState(false);
  const [tempColumns, setTempColumns] = useState<SortField[]>([]);

  const [selectedRow, setSelectedRow] = useState<AttendanceRecord | null>(null);
  const [showDetailView, setShowDetailView] = useState(false);

  const [selectedEmployee, setSelectedEmployee] =
    useState<EmployeeAttendanceCount | null>(null);




  const { data, isLoading, isError, error, refetch } = useAttendanceSummary({
    page: currentPage,
    limit: itemsPerPage,
    is_all: false,
    is_export: false,
    enabled: true,
    date_filter: filters.date_filter,
    from_date: filters.from_date,
    to_date: filters.to_date,
    keyword: filters.keyword,
  });

  const attendanceRecords = useMemo(() => {
    if (!data?.data?.records) return [];

    return data.data.records.map((record, index) => {
      const absentDays = record.days_absent;
      const presentDays = record.days_present;
      const totalDays = record.total_working_days;

      const employeeString = `${record.employee_name} (${presentDays}/${totalDays})`;

      return {
        id: index + 1 + (currentPage - 1) * itemsPerPage,
        circle: record.circle || "N/A",
        manager: record.reporting_manager.name || "N/A",
        employee: employeeString,
        absent: absentDays ? `${absentDays} days` : "N/A",
        originalData: record,
      }; 
    });
  }, [data, currentPage, itemsPerPage]);

  const {
  data: employeeAttendanceData,
  isLoading: isEmployeeAttendanceLoading,
} = useEmployeeAttendanceCount({
  date_filter: filters.date_filter,
  from_date: filters.from_date,
  to_date: filters.to_date,
  keyword: filters.keyword,
});

  const employeeList = useMemo(() => {
    if (!employeeAttendanceData?.data) return [];

    return employeeAttendanceData.data.map((emp, index) => ({
      id: emp.employee_id ?? index + 1,
      employee: `${emp.employee_name ?? "N/A"} (${emp.attendance_count}/${emp.total_working_days})`,
      originalData: emp,
    }));
  }, [employeeAttendanceData]);

  const totalPages = data?.data?.total_pages || 1;

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const handleImport = () => {
    router.push("/admin/site/SiteUploadWizard");
    console.log("Import clicked");
    setIsMenuOpen(false);
  };

  const handleExport = () => {
    setIsExportModalOpen(true);
    setIsMenuOpen(false);
  };



  const handleRowClick = useCallback((record: AttendanceRecord) => {
    setSelectedRow(record);
    setShowDetailView(true);

    if (record.originalData) {
      setSelectedEmployee({
        employee_id: record.originalData.employee_id,
        employee_name: record.originalData.employee_name,
        attendance_count: record.originalData.days_present,
        total_working_days: record.originalData.total_working_days,
      });
    }
  }, []);

  const handleBackClick = useCallback(() => {
    setShowDetailView(false);
    setSelectedRow(null);
  }, []);

  const handleSort = useCallback(
    (field: SortField) => {
      const newDirection: SortDirection =
        sortField === field && sortDirection === "asc" ? "desc" : "asc";
      setSortField(field);
      setSortDirection(newDirection);
    },
    [sortField, sortDirection]
  );

  const sortedRecords = useMemo(() => {
    if (!sortField) return attendanceRecords;

    const recordsToSort = [...attendanceRecords];

    return recordsToSort.sort((a, b) => {
      let aVal: string | number = "";
      let bVal: string | number = "";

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

      if (aVal < bVal) return sortDirection === "asc" ? -1 : 1;
      if (aVal > bVal) return sortDirection === "asc" ? 1 : -1;
      return 0;
    });
  }, [attendanceRecords, sortField, sortDirection]);

  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = Math.min(startIndex + itemsPerPage, sortedRecords.length);
  const currentRecords = sortedRecords;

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

  // Always show all columns, but hide some in detail view using CSS
  const [selectedColumns, setSelectedColumns] = useState<SortField[]>([
    "employee",
    "manager",
    "circle",
    "absent",
  ]);

  useEffect(() => {
    if (showColumnModal) {
      setTempColumns([...selectedColumns]);
    }
  }, [showColumnModal, selectedColumns]);

  const SortableHeader = useCallback(
    ({ field, children }: { field: SortField; children: React.ReactNode }) => {
      const isSorted = sortField === field;

      return (
        <th
          className={`px-2 text-left text-sm 2xl:text-base font-normal text-[#2D2D2D] dark:text-[#e3e3e3] ${showDetailView && field !== "employee" ? "hidden" : ""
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
    [handleSort, sortField, sortDirection, showDetailView]
  );

  const ShimmerRow = ({ columns = 4 }) => (
    <tr>
      {/* optional first empty cell */}
      <td className="pl-2"></td>

      {Array.from({ length: columns }).map((_, index) => (
        <td key={index} className="px-2 py-2">
          <div className="h-4 w-1/3 bg-gray-200 dark:bg-gray-700 rounded animate-pulse" />
        </td>
      ))}
    </tr>
  );



  const handleFilterChange = (newFilters: {
    date_filter?: string;
    from_date?: string;
    to_date?: string;
    keyword?: string;
  }) => {
    if (Object.keys(newFilters).length === 0 || Object.values(newFilters).every((v) => !v)) {
      setFilters({});
      setCurrentPage(1);
      return;
    }
    setFilters((prev) => ({ ...prev, ...newFilters }));
    setCurrentPage(1);
  };

  return (
    <div className="container bg-white dark:bg-gray-900 pb-1.5">
      <div className="flex justify-between items-center mb-1 mt-[-10px]">
        <div className="flex items-center space-x-2">
          <div className="relative status-dropdown">
            <button
              onClick={toggleAttendanceDropdown}
              className="flex items-center space-x-2 text-xl 2xl:text-2xl font-medium text-black dark:text-gray-100 hover:text-gray-700 dark:hover:text-gray-300"
            >
              <span>{showDetailView ? "Attendance List" : SummarizeLabel}</span>
              {!showDetailView && (
                <svg
                  className={`w-4 h-4 black transform transition-transform ${isAttendanceDropdownOpen ? "rotate-180" : ""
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
              {
                label: showDetailView ? "Attendance List" : SummarizeLabel,
                href: SummarizeHref,
              },
            ]}
          />

          {!showDetailView && (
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
          )}

          <div className="relative bg-[#fafafa] main-menu">
            <button
              onClick={toggleMenu}
              className="px-1.5 py-1 bg-[#FAFAFA] flex items-center justify-center text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 border border-gray-300 dark:border-gray-600 rounded-[3px] hover:bg-gray-100 dark:hover:bg-gray-700"
            >
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                <path d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z" />
              </svg>
            </button>

            {isMenuOpen && (
              <div className="absolute right-0 mt-2 w-30 bg-white dark:bg-gray-800 rounded-md shadow-md border border-gray-200 dark:border-gray-700 z-50">
                <div className="py-1">
                  <button
                    // onClick={handleImport}
                    className="w-full text-left px-4 py-1 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                  >
                    <div className="flex gap-2">
                      <div>
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          className="w-3.5 h-3.5 font-normal mt-1 text-blue-600"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                          strokeWidth="2"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a2 2 0 01-2 2H6a2 2 0 01-2-2V7a2 2 0 012-2h5a2 2 0 012 2v1"
                          />
                        </svg>
                      </div>
                      <div>Import</div>
                    </div>
                  </button>
                  <button
                    onClick={handleExport}
                    className="w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                  >
                    <div className="flex gap-2">
                      <div>
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          className="w-3.5 h-3.5 mt-1 text-blue-600 font-normal"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                          strokeWidth="2"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2M16 8l-4-4m0 0L8 8m4-4v12"
                          />
                        </svg>
                      </div>
                      <div>Export</div>
                    </div>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
      <ExportAttendanceModal
        open={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
        onExport={handleConfirmExport}
      />
      {showDetailView && (
        <div className="mb-1">
          <button
            onClick={handleBackClick}
            className="flex items-center gap-1 text-sm text-[#1763D0] hover:text-[#0d4ea6]"
          >
            <svg
              className="w-4 h-4 text-[#1763D0] mr-1"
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

      {!showDetailView && (
        <Filter
          onFilterChange={handleFilterChange}
          showKeyword={false}
          showAddFilter={false}
        />
      )}

      <div className={`${showDetailView ? "flex items-start gap-1" : ""}`}>
        {/* Employee list sidebar - only visible in detail view */}
        {showDetailView && (
          <div className="w-[200px] flex-shrink-0 border border-[#f1f1f1]">
            <table className="w-full [&>thead>tr>th]:py-2 [&>tbody>tr>td]:py-2">
              <thead className="bg-[#Eaeaea]/60">
                <tr>
                  <th className="px-2 text-left text-sm 2xl:text-base font-normal text-[#2D2D2D]">
                    Employee Name
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                {isEmployeeAttendanceLoading ? (
                  <tr>
                    <td className="px-2 py-4 text-sm text-gray-500">
                      Loading employees...
                    </td>
                  </tr>
                ) : employeeList.length === 0 ? (
                  <tr>
                    <td className="px-2 py-4 text-sm text-gray-500">
                      No employees found
                    </td>
                  </tr>
                ) : (
                  employeeList.map((record, index) => {
                    // Set first employee as default selected
                    // if (index === 0 && !selectedEmployee) {
                    //   setSelectedEmployee(
                    //     employeeAttendanceData?.data?.[0] || null
                    //   );
                    // }

                    return (
                      <tr
                        key={record.id}
                        className={`hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer ${selectedEmployee?.employee_id ===
                          record.originalData.employee_id
                          ? "bg-blue-50 text-[#1763D0] dark:bg-blue-900/20"
                          : ""
                          }`}
                        onClick={() => setSelectedEmployee(record.originalData)}
                      >
                        <td
                          className={`px-2 text-sm 2xl:text-base font-normal ${selectedEmployee?.employee_id ===
                            record.originalData.employee_id
                            ? "text-[#1763D0]"
                            : "text-[#5c5c5c]"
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
        )}

        <div className={showDetailView ? "flex-1" : "w-full"}>
          {showDetailView ? (
            <AbsentList employeeId={selectedEmployee?.employee_id} />
          ) : (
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
                      const col = allColumns.find((c) => c.key === colKey);
                      return (
                        <SortableHeader key={colKey} field={colKey}>
                          {col?.label}
                        </SortableHeader>
                      );
                    })}

                    {!showDetailView && (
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
                    )}
                  </tr>
                </thead>
                <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                  {isLoading ? (
                    // Show shimmer when loading
                    Array.from({ length: 10 }).map((_, index) => (
                      <ShimmerRow key={index} />
                    ))
                  ) : currentRecords.length === 0 ? (
                    // Show "No records found" when not loading but empty
                    <tr>
                      <td
                        colSpan={selectedColumns.length + 2}
                        className="px-6 py-8 text-center text-gray-500 dark:text-gray-400"
                      >
                        <div className="flex flex-col items-center justify-center">
                          <p className="text-lg font-medium">
                            No records found
                          </p>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    currentRecords.map((record) => (
                      <tr
                        key={record.id}
                        onClick={() => handleRowClick(record)}
                        className={`cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700 ${selectedRow?.id === record.id
                          ? "bg-blue-50 dark:bg-blue-900/20"
                          : ""
                          }`}
                      >
                        <td className="pl-2"></td>
                        {selectedColumns.map((colKey) => {
                          const col = allColumns.find((c) => c.key === colKey);
                          return (
                            <td
                              key={colKey}
                              className={`px-2 text-sm 2xl:text-base  font-normal ${showDetailView && colKey !== "employee"
                                ? "hidden"
                                : ""
                                } ${selectedRow?.id === record.id
                                  ? "text-[#1763D0]"
                                  : "text-[#5c5c5c]"
                                }`}
                            >
                              {col?.render
                                ? col.render(record)
                                : (record as any)[colKey]}
                            </td>
                          );
                        })}
                        {!showDetailView && <td className="px-2"></td>}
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
                                    setTempColumns((prev) => [
                                      ...prev,
                                      col.key,
                                    ]);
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
                            const col = allColumns.find(
                              (c) => c.key === colKey
                            );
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
                                    const [removed] = updated.splice(
                                      fromIdx,
                                      1
                                    );
                                    updated.splice(toIdx, 0, removed);
                                    return updated;
                                  });
                                }}
                              >
                                <span className="cursor-move">
                                  {col?.label}
                                </span>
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
                    totalCount={data?.data?.total_records || 0} // Use API total
                    pageSize={itemsPerPage}
                    totalPages={totalPages}
                    onPageChange={setCurrentPage} // This triggers API refetch
                    onPageSizeChange={setItemsPerPage} // This also triggers API refetch
                  />
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SummarizeRecord;
