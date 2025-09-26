"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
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

// Types
interface OpenTask {
  id: string;
  startDate: string;
  project: string;
  siteId: string;
  type: string;
  status: "WIP" | "COMPLETED" | "OPEN";
}

interface ApiResponse {
  code: number;
  message: string;
  data: {
    page: number;
    page_size: number;
    total_count: number;
    total_records: number;
    total_pages: number;
    records: {
      id: number;
      employee: { id: number; name: string };
      project: { id: number; client: number; name: string };
      site: { id: number; name: string };
      type: {
        id: number;
        name: string;
        activity: { id: number; name: string }[];
      }[];
      circle: { id: number; name: string };
      status: "WIP" | "COMPLETED" | "OPEN";
      assigned_by: { id: number; name: string };
      started_at: string;
      completed_at: string;
      created_at: string;
      updated_at: string;
    }[];
  };
  success: boolean;
}
type SortField = "startDate" | "project" | "siteId" | "type" | "status";
type SortDirection = "asc" | "desc";
const BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://69.62.85.16:8000";

const TaskDashboard: React.FC = () => {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [selectedPage, setSelectedPage] = useState("Assign Task");
  const [openTaskTab, setOpenTaskTab] = useState("open");
  const [tasks, setTasks] = useState<OpenTask[]>([]);
  const [loading, setLoading] = useState(true);
  const [sortedTasks, setSortedTasks] = useState<OpenTask[]>([]);

  const [error, setError] = useState<string | null>(null);
  const [sortField, setSortField] = useState<SortField | null>(null);
  const [sortDirection, setSortDirection] = useState<SortDirection>("asc");
  const itemsPerPage = 10; // number of rows per page
  const [currentPage, setCurrentPage] = useState(1);

  const [selectedEntries, setSelectedEntries] = useState(10);

  // Redirect unauthenticated users to login
  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    }
  }, [status, router]);

  // Fetch tasks from API when authenticated
  // useEffect(() => {
  //   if (status !== "authenticated") return;
  //   setLoading(true);
  //   const fetchTasks = async () => {
  //     try {
  //       const response = await fetch(`${BASE_URL}/work/all`, {
  //         headers: {
  //           Authorization: `Bearer ${session?.accessToken}`,
  //           "Content-Type": "application/json",
  //         },
  //       });
  //       if (!response.ok) {
  //         throw new Error("Failed to fetch tasks");
  //       }
  //       const data: ApiResponse = await response.json();

  //       // Map API data to OpenTask format
  //       const mappedTasks: OpenTask[] = data.data.records.map((task) => ({
  //         id: task.id.toString(),
  //         startDate: task.started_at
  //           ? new Date(task.started_at)
  //               .toLocaleDateString("en-GB", {
  //                 day: "2-digit",
  //                 month: "2-digit",
  //                 year: "numeric",
  //               })
  //               .split("/")
  //               .join("-")
  //           : "N/A",
  //         project: task.project.name,
  //         siteId: task.site.id.toString(),
  //         type: task.type[0]?.name || "N/A",
  //         status: task.status,
  //       }));

  //       setTasks(mappedTasks);
  //       setSortedTasks(mappedTasks);

  //       setError(null);
  //     } catch (err) {
  //       setError("Error fetching tasks. Please try again later.");
  //       console.error(err);
  //     } finally {
  //       setLoading(false);
  //     }
  //   };

  //   fetchTasks();
  // }, [status, session?.accessToken]);

  useEffect(() => {
    if (status !== "authenticated") return;
    setLoading(true);
    const fetchTasks = async () => {
      try {
        const response = await fetch(`${BASE_URL}/work/all`, {
          headers: {
            Authorization: `Bearer ${session?.accessToken}`,
            "Content-Type": "application/json",
          },
        });

        const text = await response.text();
        let parsed: any = null;
        try {
          parsed = text ? JSON.parse(text) : null;
        } catch (parseErr) {
          console.error(
            "[Admin AssignTask] fetchTasks - JSON parse error:",
            parseErr,
            "raw:",
            text
          );
        }

        if (!response.ok) {
          console.error(
            "[Admin AssignTask] fetchTasks - non-ok response:",
            response.status,
            response.statusText,
            "body:",
            parsed || text
          );
          throw new Error(
            `Failed to fetch tasks: ${response.status} ${response.statusText}`
          );
        }

        const data: ApiResponse | null = parsed;

        if (!data || !data.data || !Array.isArray(data.data.records)) {
          console.error(
            "[Admin AssignTask] fetchTasks - unexpected response shape:",
            parsed
          );
          setTasks([]);
          setSortedTasks([]);
          setError("No tasks returned from server");
          return;
        }

        // Map API data to OpenTask format
        const mappedTasks: OpenTask[] = data.data.records.map((task) => ({
          id: task.id.toString(),
          startDate: task.started_at
            ? new Date(task.started_at)
                .toLocaleDateString("en-GB", {
                  day: "2-digit",
                  month: "2-digit",
                  year: "numeric",
                })
                .split("/")
                .join("-")
            : "N/A",
          project: task.project?.name || "N/A",
          siteId: task.site?.id?.toString() || "N/A",
          type: task.type?.[0]?.name || "N/A",
          status: task.status,
        }));

        setTasks(mappedTasks);
        setSortedTasks(mappedTasks);

        setError(null);
      } catch (err) {
        setError("Error fetching tasks. Please try again later.");
        console.error("[Admin AssignTask] fetchTasks - error:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchTasks();
  }, [status, session?.accessToken]);

  // Show loading state while checking session
  if (status === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center">
        Loading...
      </div>
    );
  }

  // Show nothing if unauthenticated (redirect handled by useEffect)
  if (status === "unauthenticated") {
    return null;
  }

  // Calculate task statistics
  const totalTasks = tasks.length;
  const pendingTasks = tasks.filter((task) => task.status === "OPEN").length;
  const wipTasks = tasks.filter((task) => task.status === "WIP").length;
  const completedTasks = tasks.filter(
    (task) => task.status === "COMPLETED"
  ).length;

  // Shimmer row for loading state (reference: CreateSite)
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

  // Sort logic adapted from ClientList, using AssignTask's fields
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

  // SortableHeader component from ClientList, adapted for AssignTask
  const SortableHeader: React.FC<{
    field: SortField;
    children: React.ReactNode;
  }> = ({ field, children }) => (
    <th
      className="px-2 text-left text-sm font-medium text-gray-500 dark:text-[#e3e3e3] cursor-pointer select-none"
      onClick={() => handleSort(field)}
    >
      <div className="flex items-center space-x-1">
        <span>{children}</span>
        <div className="text-gray-400 text-sm mt-[-2px] hover:text-black">
          <span className="font-medium text-[10px] ml-[1px] ">&#8597;</span>{" "}
        </div>
      </div>
    </th>
  );
  // Filtered tasks for current tab
  const filteredTasks = sortTasks(
    tasks.filter((task) =>
      openTaskTab === "all"
        ? true
        : task.status === "OPEN" || task.status === "WIP"
    )
  );
  const totalEntries = filteredTasks.length;
  const totalPages = Math.ceil(totalEntries / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = Math.min(startIndex + itemsPerPage, totalEntries);
  const currentClients = filteredTasks.slice(startIndex, endIndex);

  const handlePreviousPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
    }
  };

  const handleNextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1);
    }
  };
  const [isTaskDropdownOpen, setIsTaskDropdownOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState("Assign Task");
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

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

  const [selectedColumns, setSelectedColumns] = useState<SortField[]>([
    "startDate",
    "project",
    "siteId",
    "type",
    "status",
  ]);

  const [showColumnModal, setShowColumnModal] = useState(false);
  const [tempColumns, setTempColumns] = useState<SortField[]>([]);

  useEffect(() => {
    if (showColumnModal) {
      setTempColumns([...selectedColumns]);
    }
  }, [showColumnModal, selectedColumns]);

  const [isEntriesDropdownOpen, setIsEntriesDropdownOpen] = useState(false);
  return (
    <>
      <div className="container mx-auto bg-white dark:bg-gray-900 ">
        {/* Header */}
        <div className="flex justify-between items-center mb-1 mt-[-6px]">
          <div className="flex items-center space-x-2">
            <div className="relative task-dropdown">
              <button
                onClick={() => setIsTaskDropdownOpen(!isTaskDropdownOpen)}
                className="flex items-center space-x-2 text-xl font-medium text-black dark:text-gray-100 hover:text-gray-700 dark:hover:text-gray-300"
              >
                <span>{selectedTask}</span>
                <svg
                  className={`w-4 h-4 text-gray-600 transform transition-transform ${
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
                </svg>
              </button>

              {isTaskDropdownOpen && (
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
              )}
            </div>
          </div>

          <div className="flex space-x-1">
            <Link href="/admin/assigntask/add">
              <button className="px-2 py-0.5 gap-1 bg-[#F7AC25] hover:bg-[#E8993F] border border-[#F7AC25] text-white font-medium rounded-[3px] flex items-center  text-xs ">
                {" "}
                Add Tasks
                <span className="bg-white text-[8px] text-[#F7AC25] w-2.5 h-2.5 flex items-center justify-center rounded">
                  +
                </span>
              </button>
            </Link>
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
          <h3 className="text-lg font-medium text-black mb-2 mt-[2px]">
            Task Summary
          </h3>

          <div className="grid grid-cols-4 gap-18">
            {/* Total Tasks */}
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center">
                <FileText className="w-6 h-6 text-[#F7AC25]" />
              </div>
              <div>
                <div className="text-sm text-gray-600 mb-1">Total Tasks</div>
                <div className="text-2xl font-semibold text-black">
                  {totalTasks}
                </div>
              </div>
            </div>

            {/* Pending */}
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                <Clock className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <div className="text-sm text-gray-600 mb-1">Pending</div>
                <div className="text-2xl font-semibold text-black">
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
                <div className="text-sm text-gray-600 mb-1">In Progress</div>
                <div className="text-2xl font-semibold text-black">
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
                <div className="text-sm text-gray-600 mb-1">Completed</div>
                <div className="text-2xl font-semibold text-black">
                  {completedTasks}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Task List Section */}
        <div className="bg-white rounded-lg border border-gray-200 p-2">
          <h3 className="text-lg font-medium text-black mb-2 mt-[2px]">
            Task List
          </h3>
          {error && (
            <div className="text-center py-4 text-red-600">{error}</div>
          )}

          <div className="border border-gray-200 rounded-lg ">
            {/* Task List Header */}
            <div className="flex justify-between items-center p-2 border-b border-gray-200">
              <div className="flex gap-1">
                <button
                  onClick={() => setOpenTaskTab("open")}
                  className={`px-4 py-0.5 text-xs rounded-lg border transition-colors ${
                    openTaskTab === "open"
                      ? "border-blue-600 text-blue-600"
                      : "border-gray-300 text-gray-600 hover:bg-gray-50"
                  }`}
                >
                  Open Task ({wipTasks + pendingTasks})
                </button>
                <button
                  onClick={() => setOpenTaskTab("all")}
                  className={`px-4 py-0.5 text-xs rounded-lg border transition-colors ${
                    openTaskTab === "all"
                      ? "border-blue-600 text-blue-600"
                      : "border-gray-300 text-gray-600 hover:bg-gray-50"
                  }`}
                >
                  All Task ({totalTasks})
                </button>
              </div>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-lg shadow overflow-visible">
              <div className="overflow-x-auto overflow-visible">
                <table className="w-full [&>thead>tr>th]:py-2 [&>tbody>tr>td]:py-2">
                  <thead className="bg-[#F4F8FB] dark:bg-gray-700">
                    <tr className="border-b border-[#e3e3e3]">
                      <th className="pl-2 w-10   text-right text-xs font-medium text-gray-500 dark:text-gray-300 ">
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
                      <th className="px-2 w-20 text-left text-xs font-medium text-gray-500 dark:text-gray-300 relative">
                        <div className="flex items-center gap-1">
                          <svg
                            onClick={() => setIsSearchOpen(!isSearchOpen)}
                            className="w-3 h-3 text-gray-600 cursor-pointer hover:text-gray-800"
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
                    {loading
                      ? Array.from({ length: currentClients.length || 4 }).map(
                          (_, idx) => <ShimmerRow key={idx} />
                        )
                      : currentClients.map((task) => (
                          <tr
                            key={task.id}
                            className="border-b border-gray-200 hover:bg-gray-50"
                          >
                            <td className="pl-2"></td>
                            {selectedColumns.map((colKey) => {
                              const col = allColumns.find(
                                (c) => c.key === colKey
                              );
                              return (
                                <td
                                  key={colKey}
                                  className="px-2 text-sm text-gray-600"
                                >
                                  {col?.render
                                    ? col.render(task)
                                    : (task as any)[colKey]}
                                </td>
                              );
                            })}
                            <td className="px-2"></td>
                          </tr>
                        ))}
                  </tbody>
                </table>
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
              {filteredTasks.length > 0 && (
                <div className="bg-white dark:bg-gray-800 px-4 py-2 flex items-center justify-between border-t border-[#e3e3e3] dark:border-[#e5e5e5] sm:px-6">
                  <div className="flex-1 flex justify-between sm:hidden">
                    <button
                      onClick={handlePreviousPage}
                      disabled={currentPage === 1}
                      className="relative inline-flex items-center px-4 py-2 border border-[#e3e3e3] text-sm font-medium rounded-md text-#5C5C5C bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Previous
                    </button>
                    <button
                      onClick={handleNextPage}
                      disabled={currentPage === totalPages}
                      className="ml-3 relative inline-flex items-center px-4 py-2 border border-[#e3e3e3] text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Next
                    </button>
                  </div>
                  <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
                    <div className="flex items-center space-x-2">
                      <p className="text-sm text-[#5C5C5C] font-light dark:text-[#5C5C5C]">
                        Showing{" "}
                        <span className="font-light">
                          {startIndex + 1} - {endIndex}
                        </span>{" "}
                        of <span className="font-light">{totalEntries}</span>{" "}
                        Entries
                      </p>

                      <div className="flex items-center space-x-2">
                        <label
                          htmlFor="entriesPerPage"
                          className="text-sm text-[#5C5C5C] dark:text-[#5C5C5C] font-light pl-3"
                        >
                          Entries per page:
                        </label>

                        <div className="relative entries-dropdown">
                          <button
                            onClick={() =>
                              setIsEntriesDropdownOpen(!isEntriesDropdownOpen)
                            }
                            className="flex items-center gap-1 px-2 py-0.5 border border-[#e3e3e3] rounded text-[#5C5C5C] font-light text-xs hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors duration-200"
                          >
                            <span>{itemsPerPage}</span>
                            <svg
                              className={`w-3.5 h-3.5 font-thin text-[#5C5C5C] transform transition-transform ${
                                isEntriesDropdownOpen ? "rotate-180" : ""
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
                          </button>

                          {isEntriesDropdownOpen && (
                            <div className="absolute left-0 mt-[6px] w-14 bg-white dark:bg-gray-800 rounded-md shadow-lg border border-[#e3e3e3] dark:border-[#e5e5e5] z-50">
                              <div className="py-1">
                                {[10, 25, 50, 100].map((option) => (
                                  <button
                                    key={option}
                                    onClick={() => {
                                      setSelectedEntries(option);
                                      setIsEntriesDropdownOpen(false);
                                    }}
                                    className={`w-full text-left px-4 py-1 text-xs hover:bg-gray-100 dark:hover:bg-gray-700 ${
                                      selectedEntries === option
                                        ? "bg-blue-50 dark:bg-blue-900 text-blue-700 dark:text-blue-300"
                                        : "text-gray-700 dark:text-gray-300"
                                    }`}
                                  >
                                    {option}
                                  </button>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2 ">
                      <button
                        onClick={handlePreviousPage}
                        disabled={currentPage === 1}
                        className="px-3 py-1 text-xs  text-[#5C5C5C] dark:text-[#5C5C5C] bg-white flex justify-center items-center text-center dark:bg-gray-800 border border-[#e3e3e3] dark:border-[#e5e5e5] rounded hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        Previous
                      </button>
                      <p className="px-2 text-xs text-[#5C5C5C] dark:text-[#5C5C5C] font-light">
                        {currentPage} of {totalPages} Pages
                      </p>{" "}
                      <button
                        onClick={handleNextPage}
                        disabled={currentPage === totalPages}
                        className="px-3 py-1 text-xs text-[#5C5C5C] dark:text-[#5C5C5C] flex justify-center items-center text-center bg-white dark:bg-gray-800 border border-[#e3e3e3] dark:border-[#e5e5e5] rounded hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        Next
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
