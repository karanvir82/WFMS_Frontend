"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Grid,
  MoreVertical,
  ChevronDown,
  FileText,
  Clock,
  Hourglass,
  CheckCircle,
} from "lucide-react";
import { useTasks } from "@/hooks/useAssign";
import { OpenTask } from "@/types/assign";
import { useAuthSession } from "@/hooks/useAuthSession";
import Pagination from "@/components/TableComponent/pagination";
import { usePermissions, PermissionAction } from "@/hooks/usePermissions";
import {
  approve,
  AssignTask,
  create,
  Delete,
  edit,
  full_access,
  view,
} from "@/utils/routerConstant ";
import Breadcrumbs from "@/components/Breadcrumbs/Breadcrumb";
import { assignTaskHref, assignTaskLabel } from "@/utils/breadCrumbsConstant";

// Types
type SortField =
  | "startDate"
  | "employee"
  | "project"
  | "siteId"
  | "type"
  | "status";
type SortDirection = "asc" | "desc";

const TaskDashboard: React.FC = () => {
  const { token, userInfo, status: sessionStatus } = useAuthSession();

  const router = useRouter();
  const [selectedTask, setSelectedTask] = useState("Assign Task");
  const [openTaskTab, setOpenTaskTab] = useState("open");

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Sorting state
  const [sortField, setSortField] = useState<SortField | null>(null);
  const [sortDirection, setSortDirection] = useState<SortDirection>("asc");

  // UI state
  const [isTaskDropdownOpen, setIsTaskDropdownOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedColumns, setSelectedColumns] = useState<SortField[]>([
    "startDate",
    "employee",
    "project",
    "siteId",
    "type",
    "status",
  ]);
  const [showColumnModal, setShowColumnModal] = useState(false);
  const [tempColumns, setTempColumns] = useState<SortField[]>([]);
  const { hasPermission } = usePermissions();
  const canView = hasPermission(AssignTask, view);
  const canCreate = hasPermission(AssignTask, create);
  const canEdit = hasPermission(AssignTask, edit);
  const canDelete = hasPermission(AssignTask, Delete);
  const hasFullAccess = hasPermission(AssignTask, full_access);

  useEffect(() => {
    if (!token) {
      router.push("/");
    }
  }, [token, router]);

  // Use the tasks hook with pagination
  const {
    data: tasksData = {
      records: [],
      totalCount: 0,
      currentPage: 1,
      totalPages: 0,
      pageSize: 10,
    },
    isLoading: loading,
    error,
  } = useTasks({
    page: currentPage,
    page_size: pageSize,
    fetchAll: false,
    enabled: sessionStatus === "authenticated" && canView,
  });

  const { records: tasks, totalCount, totalPages } = tasksData;

  if (typeof window !== "undefined" && token === undefined) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        Loading...
      </div>
    );
  }

  if (!token) return null;

  // Calculate task statistics from ALL records (not just current page)
  // Note: You might want to get these stats from a separate endpoint
  const totalTasks = totalCount; // Using totalCount from paginated response
  const pendingTasks = tasks.filter((task) => task.status === "OPEN").length;
  const wipTasks = tasks.filter((task) => task.status === "WIP").length;
  const completedTasks = tasks.filter(
    (task) => task.status === "COMPLETED"
  ).length;

  // Shimmer row for loading state
  const ShimmerRow = () => (
    <tr>
      <td className="pl-2 w-10 text-right">
        <div className="h-4 w-3 bg-gray-200 dark:bg-gray-700 rounded animate-pulse mx-auto"></div>
      </td>
      <td className="px-2">
        <div className="h-4 w-20 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
      </td>
      <td className="px-2">
        <div className="h-4 w-32 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
      </td>
      <td className="p-2">
        <div className="h-4 w-24 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
      </td>
      <td className="p-2">
        <div className="h-4 w-16 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
      </td>
      <td className="px-2">
        <div className="h-4 w-16 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
      </td>
    </tr>
  );

  // Sort logic - now client-side since we have paginated data
  const handleSort = (field: SortField) => {
    const newDirection: SortDirection =
      sortField === field && sortDirection === "asc" ? "desc" : "asc";
    setSortField(field);
    setSortDirection(newDirection);
  };

  const sortTasks = (tasksToSort: OpenTask[]) => {
    if (!sortField) return tasksToSort;
    return [...tasksToSort].sort((a, b) => {
      let aValue: string | number = a[sortField];
      let bValue: string | number = b[sortField];

      // For string fields, compare case-insensitively
      if (typeof aValue === "string" && typeof bValue === "string") {
        aValue = aValue.toLowerCase();
        bValue = bValue.toLowerCase();
      }

      if (aValue < bValue) return sortDirection === "asc" ? -1 : 1;
      if (aValue > bValue) return sortDirection === "asc" ? 1 : -1;
      return 0;
    });
  };

  // SortableHeader component
  const SortableHeader: React.FC<{
    field: SortField;
    children: React.ReactNode;
  }> = ({ field, children }) => (
    <th
      className="px-2 text-left text-sm 2xl:text-base font-normal text-[#2D2D2D] dark:text-[#e3e3e3] "
      onClick={() => handleSort(field)}
    >
      <div className="flex cursor-pointer items-center space-x-0.5">
        <span className="align-middle ">{children}</span>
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

  // Filtered tasks for current tab (client-side filtering on current page)
  const filteredTasks = sortTasks(
    tasks.filter((task) =>
      openTaskTab === "all"
        ? true
        : task.status === "OPEN" || task.status === "WIP"
    )
  );

  // Pagination handlers
  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const handlePageSizeChange = (size: number) => {
    setPageSize(size);
    setCurrentPage(1); // Reset to first page when page size changes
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
    render?: (task: OpenTask) => React.ReactNode;
  }[] = [
    {
      key: "startDate",
      label: "Start Date",
      render: (t) => highlightMatch(t.startDate),
    },
    {
      key: "employee",
      label: "Employee",
      render: (t) => highlightMatch(t.employee),
    },
    {
      key: "project",
      label: "Project",
      render: (t) => highlightMatch(t.project),
    },
    {
      key: "siteId",
      label: "Site ID",
      render: (t) => highlightMatch(t.siteId),
    },
    { key: "type", label: "Type", render: (t) => highlightMatch(t.type) },
    {
      key: "status",
      label: "Status",
      render: (t) => (
        <span
          className={`inline-flex items-center px-3 py-1 text-xs border rounded-lg ${
            t.status === "WIP"
              ? "border-orange-400 text-orange-400"
              : t.status === "OPEN"
                ? "border-gray-400 text-gray-400"
                : "border-green-400 text-green-400"
          }`}
        >
          {t.status}
        </span>
      ),
    },
  ];

  useEffect(() => {
    if (showColumnModal) {
      setTempColumns([...selectedColumns]);
    }
  }, [showColumnModal, selectedColumns]);
  return (
    <>
      <div className="container mx-auto bg-white dark:bg-gray-900 pb-1.5 ">
        {/* Header */}
        <div className="flex justify-between items-center mb-1 mt-[-10px] ">
          <div className="flex items-center space-x-2">
            <div className="relative task-dropdown">
              <button
                onClick={() => setIsTaskDropdownOpen(!isTaskDropdownOpen)}
                className="flex items-center space-x-2 text-xl 2xl:text-2xl font-medium text-black dark:text-gray-100 hover:text-gray-700 dark:hover:text-gray-300"
              >
                <span>{selectedTask}</span>
                {/* <svg
                  className={`w-5 h-5 text-black transform transition-transform ${
                    isTaskDropdownOpen ? "rotate-180" : ""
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
                </svg> */}
              </button>

              {/* {isTaskDropdownOpen && (
                <div className="absolute left-0 mt-[4px] w-30 bg-white dark:bg-gray-800 rounded-md shadow-lg border border-[#e3e3e3] dark:border-[#e5e5e5] z-50">
                  <div className="py-1">
                    {["Assign Task", "Attendance", "Tasks"].map((option) => (
                      <button
                        key={option}
                        onClick={() => {
                          setSelectedTask(option);
                          setIsTaskDropdownOpen(false);
                        }}
                        className={`w-full text-left px-4 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-700 ${
                          selectedTask === option
                            ? "bg-blue-50 dark:bg-blue-900 text-blue-700 dark:text-blue-300"
                            : "text-gray-700 dark:text-gray-300"
                        }`}
                      >
                        {option}
                      </button>
                    ))}
                  </div>
                </div>
              )} */}
            </div>
          </div>

          <div className="flex items-center space-x-1">
            <Breadcrumbs
              items={[{ label: assignTaskLabel, href: assignTaskHref }]}
            />
            {(canCreate || hasFullAccess) && (
              <Link href="/admin/assigntask/add">
                <button className="px-2 py-0.5 gap-1 bg-[#F7AC25] hover:bg-[#E8993F] border border-[#F7AC25] text-white font-medium rounded-[3px] flex items-center  text-sm ">
                  {" "}
                  Add Tasks
                  <span className="bg-white text-[8px] text-[#F7AC25] w-2.5 h-2.5 flex items-center justify-center rounded">
                    +
                  </span>
                </button>
              </Link>
            )}
            {/* <div className="relative main-menu">
              <button className="px-1.5 py-1 flex bg-[#FAFAFA] items-center justify-center text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 border border-gray-300 dark:border-gray-600 rounded-[3px] hover:bg-gray-100 dark:hover:bg-gray-700">
                <svg
                  className="w-3 h-3"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z" />
                </svg>
              </button>
            </div> */}
          </div>
        </div>

        {/* Task Summary Section */}
        <div className="bg-white rounded-lg border border-gray-200 p-2 mb-1">
          <h3 className="text-[18px] font-medium text-black mb-2 mt-[2px]">
            Task Summary
          </h3>

          <div className="grid grid-cols-4 gap-18">
            {/* Total Tasks */}
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center">
                <FileText className="w-6 h-6 text-[#F7AC25]" />
              </div>
              <div>
                <div className="text-base text-black font-normal mb-1">
                  Total Tasks
                </div>
                <div className="text-lg font-semibold text-black">
                  {totalTasks}
                </div>
              </div>
            </div>

            {/* Pending */}
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                <Clock className="w-8 h-8 text-blue-600" />
              </div>
              <div>
                <div className="text-base text-black font-normal mb-1">
                  Pending
                </div>
                <div className="text-lg font-semibold text-black">
                  {pendingTasks}
                </div>
              </div>
            </div>

            {/* In Progress */}
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-pink-100 rounded-full flex items-center justify-center">
                <Hourglass className="w-6 h-6 text-pink-600" />
              </div>
              <div>
                <div className="text-base text-black font-normal mb-1">
                  In Progress
                </div>
                <div className="text-lg font-semibold text-black">
                  {wipTasks}
                </div>
              </div>
            </div>

            {/* Completed */}
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                <CheckCircle className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <div className="text-base text-black font-normal mb-1">
                  Completed
                </div>
                <div className="text-lg font-semibold text-black">
                  {completedTasks}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Task List Section */}
        <div className="bg-white rounded-lg border border-gray-200 p-2">
          <h3 className="text-[18px] font-medium text-black mb-2 mt-[2px]">
            Task List
          </h3>
          {error && (
            <div className="text-center py-4 text-red-600">{error.message}</div>
          )}

          <div className="border border-gray-200 rounded-lg ">
            {/* Task List Header */}
            <div className="flex justify-between items-center p-2 border-b border-gray-200">
              <div className="flex gap-1">
                <button
                  onClick={() => setOpenTaskTab("open")}
                  className={`px-4 py-0.5 text-sm rounded-lg border transition-colors ${
                    openTaskTab === "open"
                      ? "border-blue-600 text-blue-600"
                      : "border-gray-300 text-gray-600 hover:bg-gray-50"
                  }`}
                >
                  Open Task ({pendingTasks})
                </button>
                <button
                  onClick={() => setOpenTaskTab("all")}
                  className={`px-4 py-0.5 text-sm rounded-lg border transition-colors ${
                    openTaskTab === "all"
                      ? "border-blue-600 text-blue-600"
                      : "border-gray-300 text-gray-600 hover:bg-gray-50"
                  }`}
                >
                  All Task ({pendingTasks + completedTasks + wipTasks})
                </button>
              </div>
            </div>

            <div className="border border-[#f1f1f1] ">
              <table className="w-full [&>thead>tr>th]:py-2 [&>tbody>tr>td]:py-1">
                <thead className="bg-[#Eaeaea]/60">
                  <tr>
                    <th className="pl-2 w-10   text-right text-sm 2xl:text-base font-normal text-[#2d2d2d] dark:text-gray-300 ">
                      <img
                        src="/images/icon/customize-icon.svg"
                        alt="customize-icon"
                        className="w-3 h-3 cursor-pointer"
                        onClick={() => setShowColumnModal(true)}
                      />
                    </th>
                    {selectedColumns.map((colKey) => {
                      const col = allColumns.find((c) => c.key === colKey);
                      return (
                        <SortableHeader key={colKey} field={colKey}>
                          {col?.label}
                        </SortableHeader>
                      );
                    })}{" "}
                    <th className="px-2 cursor-pointer text-left text-sm 2xl:text-base  font-normal text-[#2d2d2d] dark:text-gray-300 ">
                      <div className="flex items-center gap-1">
                        <svg
                          onClick={() => setIsSearchOpen(!isSearchOpen)}
                          className="w-4 h-4 text-[#2d2d2d] cursor-pointer hover:text-gray-800"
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
                              className="ml-1 px-2 py-0.5 text-xs border border-[#e3e3e3] rounded focus:outline-none"
                            />
                          </>
                        )}
                      </div>
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                  {!canView && !hasFullAccess ? (
                    <tr>
                      <td
                        colSpan={selectedColumns.length + 3}
                        className="px-4 py-8 text-center text-[#5c5c5c] dark:text-gray-400"
                      >
                        <div className="flex flex-col items-center justify-center">
                          <svg
                            className="w-12 h-12 text-[#5C5C5C] mb-2"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                            />
                          </svg>
                          <p className="text-base font-medium text-[#5C5C5C]">
                            You don't have permission to view tasks data
                          </p>
                          <p className="text-sm text-[#5C5C5C] mt-1">
                            Contact your administrator for access
                          </p>
                        </div>
                      </td>
                    </tr>
                  ) : loading ? (
                    Array.from({ length: filteredTasks.length || 4 }).map(
                      (_, idx) => <ShimmerRow key={idx} />
                    )
                  ) : (
                    filteredTasks.map((task) => (
                      <tr
                        key={task.id}
                        className="bg-white dark:bg-gray-900 border-b border-[#f1f1f1] dark:border-[#e5e5e5] hover:bg-gray-50 dark:hover:bg-gray-800 text-sm 2xl:text-base transition-colors duration-200"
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
                                ? col.render(task)
                                : (task as any)[colKey]}
                            </td>
                          );
                        })}
                        <td className="px-2"></td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
              <div className="border-t border-[#f1f1f1]">
                {canView && (
                  <Pagination
                    currentPage={currentPage}
                    totalCount={totalCount}
                    pageSize={pageSize}
                    totalPages={totalPages}
                    isLoading={loading}
                    pageSizeOptions={[10, 20, 50, 100]}
                    onPageChange={handlePageChange}
                    onPageSizeChange={handlePageSizeChange}
                  />
                )}
              </div>
              {showColumnModal && (
                <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-40 z-50">
                  <div className="bg-white rounded-lg shadow-lg w-[550px] h-[80vh] pt-4  flex flex-col">
                    {/* Header */}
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

                    {/* Divider below heading */}
                    <div className="h-px bg-[#e5edf9] mb-2"></div>

                    {/* Main Content */}
                    <div className="flex gap-3 flex-1 overflow-y-auto mx-4">
                      {/* Available Columns */}
                      <div className="w-1/2">
                        <h3 className="font-normal text-black mb-3 text-md">
                          Available Columns
                        </h3>

                        <div className="space-y-1 max-h-64 overflow-y-auto  p-2 ">
                          {allColumns.map((col) => (
                            <label
                              key={col.key}
                              className="flex items-center space-x-2 text-[14px]  text-black font-normal"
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

                      {/* Vertical Divider */}
                      <div className="w-px bg-[#e5edf9]"></div>

                      {/* Selected Columns */}
                      <div className="w-1/2">
                        <h3 className="font-normal text-black text-[16px] mb-0">
                          Selected Columns
                        </h3>
                        <div className="text-[10px] text-black font-ligh mb-1.5 mt-[-6px]">
                          Drag to Reorder
                        </div>
                        <div className="space-y-1 max-h-64 overflow-y-auto  ">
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

                    {/* Footer Buttons */}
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
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default TaskDashboard;
