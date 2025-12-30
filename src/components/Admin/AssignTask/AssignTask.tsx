"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  List,
  ChevronDown,
  MoreVertical,
  Plus,
  Minus,
  Search,
  Clock,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  X,
} from "lucide-react";
// Import new hooks
import { useTasks, useEmployees, useReassignTask } from "@/hooks/useAssign";
import { useAuthSession } from "@/hooks/useAuthSession";
import Pagination from "@/components/TableComponent/pagination";
import { usePermissions } from "@/hooks/usePermissions";
import { AssignTask, create, full_access, view } from "@/utils/routerConstant ";
import Breadcrumbs from "@/components/Breadcrumbs/Breadcrumb";
import { assignTaskHref, assignTaskLabel } from "@/utils/breadCrumbsConstant";
import { toast } from "sonner";
import Image from "next/image";

// --- REMOVE DUMMY USERS ARRAY ---

const alphabets = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

// Types (Keep existing types)
type SortField =
  | "startDate"
  | "employee"
  | "project"
  | "siteId"
  | "type"
  | "status";
type SortDirection = "asc" | "desc";
type DateFilterOption =
  | "All Time"
  | "Today"
  | "Last 7 days"
  | "This Month"
  | "Previous Month"
  | "Previous Quarter"
  | "Previous Year"
  | "Custom Date";

// --- KEEP SingleCalendarDateRangePicker COMPONENT AS IS ---
const SingleCalendarDateRangePicker = ({
  onClose,
  onApply,
}: {
  onClose: () => void;
  onApply: (start: Date, end: Date) => void;
}) => {
  // ... (Keep existing implementation) ...
  // Note: I am omitting the body of this component for brevity as it remains unchanged
  // Please ensure the original code for the calendar stays here.
  const [currentDate, setCurrentDate] = useState(new Date());
  const [startDate, setStartDate] = useState<Date | null>(null);
  const [endDate, setEndDate] = useState<Date | null>(null);
  const [selectingField, setSelectingField] = useState<"start" | "end">(
    "start"
  );
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDay = new Date(year, month, 1).getDay();
  const monthNames = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];
  const handleDateClick = (day: number) => {
    const clickedDate = new Date(year, month, day);
    clickedDate.setHours(0, 0, 0, 0);
    if (selectingField === "start") {
      setStartDate(clickedDate);
      setEndDate(null);
      setSelectingField("end");
    } else {
      if (startDate && clickedDate < startDate) {
        setStartDate(clickedDate);
        setEndDate(null);
      } else {
        setEndDate(clickedDate);
      }
    }
  };
  const handleApply = () => {
    if (startDate && endDate) {
      onApply(startDate, endDate);
    } else if (startDate) {
      onApply(startDate, startDate);
    }
  };
  const nextMonth = () => setCurrentDate(new Date(year, month + 1, 1));
  const prevMonth = () => setCurrentDate(new Date(year, month - 1, 1));
  const formatDisplayDate = (d: Date | null) => {
    if (!d) return "Please select";
    return d.toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div className="bg-white rounded-lg shadow-xl border border-gray-200 w-[320px] overflow-hidden select-none animate-in fade-in zoom-in-95 duration-200">
      <div className="flex justify-between items-center px-4 py-3 border-b border-gray-100">
        <button
          onClick={onClose}
          className="text-blue-500 text-sm font-medium hover:text-blue-700"
        >
          Cancel
        </button>
        <button
          onClick={handleApply}
          className={`text-sm font-medium ${startDate && endDate ? "text-blue-500 hover:text-blue-700" : "text-gray-300 cursor-not-allowed"}`}
        >
          Set
        </button>
      </div>
      <div className="bg-gray-100 p-4 flex gap-3">
        <div
          className={`flex-1 bg-white rounded p-2 border cursor-pointer transition-colors ${selectingField === "start" ? "border-blue-500 ring-1 ring-blue-100" : "border-gray-200"}`}
          onClick={() => setSelectingField("start")}
        >
          <div className="text-[10px] text-gray-500 font-semibold mb-0.5">
            Start
          </div>
          <div
            className={`text-xs ${startDate ? "text-gray-900" : "text-gray-400"}`}
          >
            {formatDisplayDate(startDate)}
          </div>
        </div>
        <div
          className={`flex-1 bg-white rounded p-2 border cursor-pointer transition-colors ${selectingField === "end" ? "border-blue-500 ring-1 ring-blue-100" : "border-gray-200"}`}
          onClick={() => setSelectingField("end")}
        >
          <div className="text-[10px] text-gray-500 font-semibold mb-0.5">
            End
          </div>
          <div
            className={`text-xs ${endDate ? "text-gray-900" : "text-gray-400"}`}
          >
            {formatDisplayDate(endDate)}
          </div>
        </div>
      </div>
      <div className="p-4">
        <div className="flex justify-between items-center mb-4">
          <span className="text-blue-600 text-sm font-medium">
            {monthNames[month]} {year}
          </span>
          <div className="flex gap-4">
            <button onClick={prevMonth}>
              <ChevronLeft className="w-4 h-4 text-blue-500" />
            </button>
            <button onClick={nextMonth}>
              <ChevronRight className="w-4 h-4 text-blue-500" />
            </button>
          </div>
        </div>
        <div className="grid grid-cols-7 mb-2">
          {["S", "M", "T", "W", "T", "F", "S"].map((d, i) => (
            <div
              key={i}
              className="text-center text-[10px] text-gray-400 font-medium"
            >
              {d}
            </div>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-y-1">
          {Array.from({ length: firstDay }).map((_, i) => (
            <div key={`empty-${i}`} />
          ))}
          {Array.from({ length: daysInMonth }).map((_, i) => {
            const d = i + 1;
            const thisDate = new Date(year, month, d);
            thisDate.setHours(0, 0, 0, 0);
            const isStart =
              startDate && thisDate.getTime() === startDate.getTime();
            const isEnd = endDate && thisDate.getTime() === endDate.getTime();
            const isInRange =
              startDate &&
              endDate &&
              thisDate > startDate &&
              thisDate < endDate;
            let bgClass = "";
            let textClass = "text-gray-700 hover:bg-gray-100";
            if (isStart || isEnd) {
              bgClass = "bg-blue-500 rounded-full";
              textClass = "text-white";
            } else if (isInRange) {
              bgClass = "bg-blue-50";
              textClass = "text-blue-600";
            }
            return (
              <div
                key={d}
                className={`h-8 flex items-center justify-center cursor-pointer relative p-[1px]`}
                onClick={() => handleDateClick(d)}
              >
                <div
                  className={`w-full h-full flex items-center justify-center text-xs font-medium transition-all ${bgClass} ${textClass}`}
                >
                  {d}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

const TaskDashboard: React.FC = () => {
  const { token, status: sessionStatus } = useAuthSession();
  const router = useRouter();

  // --- STATE ---
  const [activeTab, setActiveTab] = useState("All Task");
  const [viewMode, setViewMode] = useState<"list" | "grid">("list");
  const [expandedRowIds, setExpandedRowIds] = useState<Set<string | number>>(
    new Set()
  );

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [sortField, setSortField] = useState<SortField | null>(null);
  const [sortDirection, setSortDirection] = useState<SortDirection>("asc");
  const [filterColumnLabel, setFilterColumnLabel] = useState("All");
  const [isFilterDropdownOpen, setIsFilterDropdownOpen] = useState(false);

  // Date Filtering State
  const [selectedDateFilter, setSelectedDateFilter] =
    useState<DateFilterOption>("All Time");
  const [isDateDropdownOpen, setIsDateDropdownOpen] = useState(false);
  const [dateRange, setDateRange] = useState<{
    from: string | null;
    to: string | null;
  }>({ from: null, to: null });

  // Custom Date Popover State
  const [isCustomDateOpen, setIsCustomDateOpen] = useState(false);

  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  // Reassign POPOVER State
  const [popoverState, setPopoverState] = useState<{
    isOpen: boolean;
    position: { top: number; left: number } | null;
    task: any | null;
  }>({ isOpen: false, position: null, task: null });

  const [reassignSearch, setReassignSearch] = useState("");
  const [selectedUserForReassign, setSelectedUserForReassign] =
    useState<any>(null);

  // Success Modal State
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [successModalData, setSuccessModalData] = useState<any>(null);

  const { hasPermission } = usePermissions();
  const canView = hasPermission(AssignTask, view);
  const canCreate = hasPermission(AssignTask, create);
  const hasFullAccess = hasPermission(AssignTask, full_access);

  // Add this inside the TaskDashboard component state section
  const [pendingReassignPayload, setPendingReassignPayload] =
    useState<any>(null);

  // --- API HOOKS ---
  // Fetch Employees
  const { data: employeesData, isLoading: isEmployeesLoading } = useEmployees();

  // Reassign Mutation
  const reassignMutation = useReassignTask();

  useEffect(() => {
    if (!token) router.push("/");
  }, [token, router]);

  // Calculate Date Range on Filter Change
  useEffect(() => {
    if (selectedDateFilter === "Custom Date") return;

    const calculateDateRange = () => {
      const today = new Date();
      let from: Date | null = new Date();
      let to: Date | null = new Date();

      switch (selectedDateFilter) {
        case "All Time":
          from = null;
          to = null;
          break;
        case "Today":
          break;
        case "Last 7 days":
          from.setDate(today.getDate() - 7);
          break;
        case "This Month":
          from = new Date(today.getFullYear(), today.getMonth(), 1);
          break;
        case "Previous Month":
          from = new Date(today.getFullYear(), today.getMonth() - 1, 1);
          to = new Date(today.getFullYear(), today.getMonth(), 0);
          break;
        case "Previous Quarter":
          const currentQuarter = Math.floor((today.getMonth() + 3) / 3);
          const prevQuarter = currentQuarter - 1;
          const prevQuarterStartMonth = (prevQuarter - 1) * 3;
          if (prevQuarter === 0) {
            from = new Date(today.getFullYear() - 1, 9, 1);
            to = new Date(today.getFullYear() - 1, 12, 0);
          } else {
            from = new Date(today.getFullYear(), prevQuarterStartMonth, 1);
            to = new Date(today.getFullYear(), prevQuarterStartMonth + 3, 0);
          }
          break;
        case "Previous Year":
          from = new Date(today.getFullYear() - 1, 0, 1);
          to = new Date(today.getFullYear() - 1, 11, 31);
          break;
        default:
          from = null;
          to = null;
      }

      const formatDate = (d: Date) => d.toISOString().split("T")[0];
      setDateRange({
        from: from ? formatDate(from) : null,
        to: to ? formatDate(to) : null,
      });
    };

    calculateDateRange();
  }, [selectedDateFilter]);

  const handleCustomDateApply = (start: Date, end: Date) => {
    const formatDate = (d: Date) => d.toISOString().split("T")[0];
    setDateRange({ from: formatDate(start), to: formatDate(end) });
    setIsCustomDateOpen(false);
    setIsDateDropdownOpen(false);
  };

  const {
    data: tasksData = {
      records: [],
      totalCount: 0,
      currentPage: 1,
      totalPages: 0,
      pageSize: 10,
      taskSummary: { total: 0, pending: 0, inProgress: 0, completed: 0 },
    },
    isLoading: loading,
  } = useTasks({
    page: currentPage,
    page_size: pageSize,
    fetchAll: false,
    enabled: sessionStatus === "authenticated" && canView,
    from_date: dateRange.from,
    to_date: dateRange.to,
  });

  const { records: tasks, totalCount, totalPages, taskSummary } = tasksData;

  const sortedTasks = React.useMemo(() => {
    if (!sortField) return tasks;
    return [...tasks].sort((a: any, b: any) => {
      const aValue = a[sortField];
      const bValue = b[sortField];
      if (aValue == null && bValue == null) return 0;
      if (aValue == null) return sortDirection === "asc" ? -1 : 1;
      if (bValue == null) return sortDirection === "asc" ? 1 : -1;
      if (typeof aValue === "number" && typeof bValue === "number") {
        return sortDirection === "asc" ? aValue - bValue : bValue - aValue;
      }
      return sortDirection === "asc"
        ? String(aValue).localeCompare(String(bValue))
        : String(bValue).localeCompare(String(aValue));
    });
  }, [tasks, sortField, sortDirection]);

  const filteredTasks = sortedTasks.filter((task: any) => {
    if (activeTab === "All Task") return true;
    if (activeTab === "Completed") return task.mainTypeStatus === "COMPLETED";
    if (activeTab === "In Progress") return task.mainTypeStatus === "WIP";
    if (activeTab === "Pending")
      return (
        task.mainTypeStatus === "OPEN" || task.mainTypeStatus === "PENDING"
      );
    return true;
  });

  const handleSort = (field: SortField) => {
    const newDirection =
      sortField === field && sortDirection === "asc" ? "desc" : "asc";
    setSortField(field);
    setSortDirection(newDirection);
  };

  const handlePageChange = (page: number) => setCurrentPage(page);
  const handlePageSizeChange = (size: number) => {
    setPageSize(size);
    setCurrentPage(1);
  };

  const toggleRow = (id: string | number) => {
    const newSet = new Set(expandedRowIds);
    if (newSet.has(id)) newSet.delete(id);
    else newSet.add(id);
    setExpandedRowIds(newSet);
  };

  const handleReassignClick = (
    e: React.MouseEvent<HTMLButtonElement>,
    task: any
  ) => {
    e.stopPropagation();
    const rect = e.currentTarget.getBoundingClientRect();
    setSelectedUserForReassign(null);
    setReassignSearch("");
    setPopoverState({
      isOpen: true,
      position: {
        top: rect.bottom + window.scrollY + 2,
        left: rect.left + window.scrollX - 350,
      },
      task: task,
    });
  };

  // --- UPDATED SUBMIT LOGIC ---
  const handleReassignSubmit = () => {
    // 1. Validation
    if (!selectedUserForReassign || !popoverState.task) {
      toast.error("Please select an employee to reassign.");
      return;
    }

    // 2. Extract Data
    const typeId = popoverState.task.id;
    const workSiteId = popoverState.task.siteDbId;
    const newEmployeeId = selectedUserForReassign.employee_id;

    if (!workSiteId) {
      toast.error("Missing Site DB ID. Cannot reassign.");
      return;
    }

    // 3. Store Payload for the "DONE" button to use later
    setPendingReassignPayload({
      new_employee_id: newEmployeeId,
      type_id: typeId,
      work_site_id: workSiteId,
    });

    // 4. Set Display Data for the Modal
    setSuccessModalData({
      employee: selectedUserForReassign.name,
      siteId: popoverState.task.siteIdDisplay,
      poNumber: popoverState.task.poNumber,
      project: popoverState.task.project,
      type: popoverState.task.name,
    });

    // 5. Close Popover & Open Modal
    // Note: No API call happens here yet.
    setPopoverState({ isOpen: false, position: null, task: null });
    setShowSuccessModal(true);
  };

  const handleFinalReassign = () => {
    if (!pendingReassignPayload) return;

    // 1. Call API
    reassignMutation.mutate(pendingReassignPayload, {
      onSuccess: (response: any) => {
        // 2. Handle Logic Failure
        if (response.success === false) {
          toast.error(response.message || "Failed to reassign task.");
          // We do NOT close the modal if it fails, or you can choose to close it.
          // Usually, on error, we might want to keep it open or close it.
          // Given the flow, let's close it to reset.
          setShowSuccessModal(false);
          return;
        }

        // 3. Handle Success
        toast.success(response.message || "Task reassigned successfully!");
        setShowSuccessModal(false); // Close the modal
        setPendingReassignPayload(null); // Clear payload
      },
      onError: (error: any) => {
        // 4. Handle Network Errors
        console.error("Reassign API Error:", error);
        const errorMsg =
          error?.response?.data?.message || "Network error. Please try again.";
        toast.error(errorMsg);
        setShowSuccessModal(false);
      },
    });
  };

  const getStatusStyle = (status: string) => {
    const s = status?.toUpperCase();
    if (s === "COMPLETED") return "text-green-500 font-medium";
    if (s === "WIP") return "text-orange-400 font-medium";
    if (s === "PENDING" || s === "OPEN") return "text-blue-400 font-medium";
    return "text-gray-500";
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

  if (typeof window !== "undefined" && token === undefined)
    return <div>Loading...</div>;
  if (!token) return null;

  const tabs = [
    { id: "All Task", label: "All Task", count: taskSummary.total },
    { id: "Completed", label: "Completed", count: taskSummary.completed },
    { id: "In Progress", label: "In Progress", count: taskSummary.inProgress },
    { id: "Pending", label: "Pending", count: taskSummary.pending },
  ];

  const dateOptions: DateFilterOption[] = [
    "All Time",
    "Today",
    "Last 7 days",
    "This Month",
    "Previous Month",
    "Previous Quarter",
    "Previous Year",
    "Custom Date",
  ];

  return (
    <div className="container  bg-white dark:bg-gray-900 pb-1.5  relative">
      {/* --- SUCCESS MODAL --- */}
      {/* --- SUCCESS MODAL --- */}
      {showSuccessModal && successModalData && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 backdrop-blur-sm">
          <div className="bg-white rounded-lg shadow-xl overflow-hidden w-[430px] animate-in fade-in zoom-in-95 duration-200">
            <div className="bg-[#1455B2] text-white py-3 px-6 text-center">
              {/* You might want to change this text to 'Confirm Reassignment' since it hasn't happened yet, 
                        but keeping it as is per request */}
              <h2 className="text-lg font-medium">
                Task Reassigned Successfully
              </h2>
            </div>
            <div className="p-6">
              <div className="space-y-3 mb-4">
                <div className="flex">
                  <span className="font-semibold text-gray-800 w-24">
                    Employee:
                  </span>
                  <span className="text-gray-600">
                    {successModalData.employee}
                  </span>
                </div>
                <div className="flex">
                  <span className="font-semibold text-gray-800 w-24">
                    Site ID/PO:
                  </span>
                  <span className="text-gray-600">
                    {successModalData.siteId} / {successModalData.poNumber}
                  </span>
                </div>
                <div className="flex">
                  <span className="font-semibold text-gray-800 w-24">
                    Project:
                  </span>
                  <span className="text-gray-600">
                    {successModalData.project}
                  </span>
                </div>
                <div className="flex">
                  <span className="font-semibold text-gray-800 w-24">
                    Types:
                  </span>
                  <span className="text-gray-600">{successModalData.type}</span>
                </div>
              </div>
              <div className="flex justify-center mb-4">
                <Image
                  src="/images/icon/success.svg"
                  alt="Success"
                  width={80}
                  height={80}
                />
              </div>
              <div className="flex justify-center">
                {/* UPDATE: Change onClick to handleFinalReassign */}
                <button
                  onClick={handleFinalReassign}
                  disabled={reassignMutation.isPending}
                  className={`bg-[#1455B2] hover:bg-blue-700 text-white px-8 py-2 rounded font-medium text-sm transition-colors ${reassignMutation.isPending ? "opacity-70 cursor-wait" : ""}`}
                >
                  {reassignMutation.isPending ? "PROCESSING..." : "DONE"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* --- REASSIGN POPOVER --- */}
      {popoverState.isOpen && popoverState.position && (
        <>
          <div
            className="fixed inset-0 z-40 bg-transparent"
            onClick={() => setPopoverState({ ...popoverState, isOpen: false })}
          ></div>
          <div
            className="absolute z-50 bg-white rounded-lg shadow-2xl border border-gray-100 w-[270px] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-100"
            style={{
              top: popoverState.position.top,
              left: popoverState.position.left,
            }}
          >
            <div className="px-3 py-2 border-b border-gray-100 bg-gray-50/50 flex justify-between items-center">
              <span className="text-xs font-semibold text-blue-600">
                Reassign
              </span>
              <button
                onClick={() =>
                  setPopoverState({ ...popoverState, isOpen: false })
                }
                className="text-gray-400 hover:text-gray-600"
              >
                <span className="text-lg leading-none">&times;</span>
              </button>
            </div>
            <div className="flex h-[280px]">
              <div className="flex-1 flex flex-col">
                <div className="p-2 border-b border-gray-100">
                  <div className="relative">
                    <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-3 h-3 text-gray-400" />
                    <input
                      autoFocus
                      type="text"
                      placeholder="Search Employee"
                      className="w-full pl-7 pr-2 py-1.5 bg-gray-50 border border-gray-200 rounded text-xs focus:outline-none focus:border-blue-500"
                      value={reassignSearch}
                      onChange={(e) => setReassignSearch(e.target.value)}
                    />
                  </div>
                </div>
                <div className="overflow-y-auto flex-1 p-1 custom-scrollbar">
                  {isEmployeesLoading ? (
                    <div className="text-xs text-gray-500 text-center py-4">
                      Loading employees...
                    </div>
                  ) : (
                    employeesData?.data?.employees
                      ?.filter((u) =>
                        u.name
                          .toLowerCase()
                          .includes(reassignSearch.toLowerCase())
                      )
                      .map((user) => {
                        const isCurrent =
                          user.name === popoverState.task.assignedTo;
                        const isSelected =
                          selectedUserForReassign?.employee_id ===
                          user.employee_id;

                        // Generate Initials
                        const initials = user.name
                          .split(" ")
                          .map((n: string) => n[0])
                          .join("")
                          .substring(0, 2)
                          .toUpperCase();

                        return (
                          <div
                            key={user.employee_id}
                            className={`flex items-center gap-2 p-1.5 rounded cursor-pointer mb-0.5 transition-colors ${isSelected ? "bg-blue-600 text-white" : isCurrent ? "bg-blue-50 border border-blue-100" : "hover:bg-gray-50"}`}
                            onClick={() => setSelectedUserForReassign(user)}
                          >
                            <div
                              className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-medium ${isSelected ? "bg-white text-blue-600" : isCurrent ? "bg-blue-500 text-white" : "bg-gray-100 text-gray-500"}`}
                            >
                              {initials}
                            </div>
                            <div className="flex flex-col">
                              <span
                                className={`text-xs ${isSelected ? "text-white" : isCurrent ? "font-semibold text-blue-700" : "text-gray-600"}`}
                              >
                                {user.name}
                              </span>
                            </div>
                          </div>
                        );
                      })
                  )}
                </div>
                <div className="p-2 border-t border-gray-100 flex justify-end gap-2 bg-gray-50">
                  <button
                    onClick={() =>
                      setPopoverState({ ...popoverState, isOpen: false })
                    }
                    className="px-3 py-1 text-xs font-medium text-gray-500 hover:text-gray-700 hover:bg-gray-200 rounded transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleReassignSubmit}
                    disabled={
                      !selectedUserForReassign || reassignMutation.isPending
                    }
                    className={`px-3 py-1 text-xs font-medium text-white rounded transition-colors ${selectedUserForReassign && !reassignMutation.isPending ? "bg-blue-600 hover:bg-blue-700 shadow-sm" : "bg-blue-300 cursor-not-allowed"}`}
                  >
                    {reassignMutation.isPending ? "Saving..." : "Submit"}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {/* --- HEADER --- */}
      <div className="flex justify-between items-center mb-1 mt-[-10px]">
        <div className="flex items-center space-x-2">
          <div className="relative task-dropdown">
            <button className="flex items-center space-x-2 text-xl 2xl:text-2xl font-medium text-black dark:text-gray-100">
              <span>Assigned Task</span>
              <ChevronDown className="w-5 h-5 transition-transform " />
            </button>
          </div>
        </div>
        <div className="flex items-center space-x-1">
          <Breadcrumbs
            items={[{ label: assignTaskLabel, href: assignTaskHref }]}
          />

          {/* DATE FILTER DROPDOWN */}
          <div className="relative">
            <button
              onClick={() => setIsDateDropdownOpen(!isDateDropdownOpen)}
              className="bg-[#FAFAFA] border border-gray-200 rounded-[4px] px-2 py-0.5 flex items-center gap-2 text-sm text-gray-600  cursor-pointer hover:bg-gray-50"
            >
              <Clock className="w-4 h-4 text-[#5C5C5C]" />
              <span>{selectedDateFilter}</span>
              <ChevronDown className="w-3 h-3 text-[#5C5C5C]" />
            </button>
            {isDateDropdownOpen && (
              <>
                <div
                  className="fixed inset-0 z-20 bg-transparent"
                  onClick={() => setIsDateDropdownOpen(false)}
                ></div>
                <div className="absolute top-full right-0 mt-1 w-40 bg-white border border-gray-200 shadow-lg rounded-lg z-30 py-1">
                  {dateOptions.map((option) => (
                    <div
                      key={option}
                      className={`px-3 py-1.5 text-sm cursor-pointer hover:bg-gray-50 ${selectedDateFilter === option ? "text-blue-600 font-medium bg-blue-50" : "text-gray-700"}`}
                      onClick={() => {
                        if (option === "Custom Date") {
                          setIsCustomDateOpen(true);
                          setSelectedDateFilter("Custom Date");
                          setIsDateDropdownOpen(false); // Close main dropdown
                        } else {
                          setSelectedDateFilter(option);
                          setIsCustomDateOpen(false);
                          setIsDateDropdownOpen(false);
                        }
                      }}
                    >
                      {option}
                    </div>
                  ))}
                </div>
              </>
            )}

            {/* Custom Date Popover - Anchored to button/dropdown */}
            {isCustomDateOpen && (
              <>
                <div
                  className="fixed inset-0 z-40 bg-transparent"
                  onClick={() => setIsCustomDateOpen(false)}
                ></div>
                <div className="absolute top-full right-0 mt-2 z-50">
                  <SingleCalendarDateRangePicker
                    onClose={() => setIsCustomDateOpen(false)}
                    onApply={handleCustomDateApply}
                  />
                </div>
              </>
            )}
          </div>

          {(canCreate || hasFullAccess) && (
            <Link href="/admin/assigntask/add">
              <button className="px-2 py-0.5 gap-1 bg-[#F7AC25] hover:bg-[#E8993F] border border-[#F7AC25] text-white font-medium rounded-[3px] flex items-center text-sm">
                Add Tasks
                <span className="bg-white text-[8px] text-[#F7AC25] w-2.5 h-2.5 flex items-center justify-center rounded">
                  +
                </span>
              </button>
            </Link>
          )}
        </div>
      </div>

      <div className="bg-[#FAFAFA] rounded-lg border border-gray-200 p-2 mb-1">
        <h3 className="text-[13px] font-regular text-[#5C5C5C] mb-2 mt-[2px]">
          TASK SUMMARY
        </h3>
        <div className="grid grid-cols-4 gap-18">
          <SummaryCard
            icon={<TotalTasksIcon />}
            bg="bg-orange-100"
            title="Total Tasks"
            count={taskSummary.total}
          />
          <SummaryCard
            icon={<PendingIcon />}
            bg="bg-blue-100"
            title="Pending"
            count={taskSummary.pending}
          />
          <SummaryCard
            icon={<InProgressIcon />}
            bg="bg-pink-100"
            title="In Progress"
            count={taskSummary.inProgress}
          />
          <SummaryCard
            icon={<CompletedIcon />}
            bg="bg-green-100"
            title="Completed"
            count={taskSummary.completed}
          />
        </div>
      </div>

      <div className=" bg-white">
        {/* ... (Search and View Mode Controls remain the same) ... */}
        <div className="flex justify-between items-center p-2 border-b border-gray-200">
          <div className="flex gap-1">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-0.5 text-sm rounded-lg border transition-colors ${activeTab === tab.id ? "border-blue-600 text-blue-600 bg-blue-50/50" : "border-gray-300 text-gray-600 hover:bg-gray-50"}`}
              >
                {tab.label} ({tab.count})
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2">
            {viewMode === "grid" && (
              <div className="relative">
                <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-8 pr-2 py-0.5 text-sm border border-gray-200 rounded-[3px] focus:outline-none focus:border-blue-500 w-48"
                />
              </div>
            )}
            <div className="flex items-center border border-gray-200 rounded-[3px] bg-[#FAFAFA]">
              <button
                onClick={() => setViewMode("list")}
                className={`p-1 ${viewMode === "list" ? "bg-gray-200 text-gray-600" : "text-gray-600"}`}
              >
                <List className="w-4 h-4" />
              </button>
              <div className="w-[1px] h-4 bg-gray-300"></div>
              <button
                onClick={() => setViewMode("grid")}
                className={`p-1 ${viewMode === "grid" ? "bg-gray-200 text-gray-800" : "text-gray-400 hover:text-gray-600"}`}
              >
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 15 15"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    fill-rule="evenodd"
                    clip-rule="evenodd"
                    d="M2.53373 8.55493e-07C2.54288 8.55493e-07 2.55205 8.55493e-07 2.56125 8.55493e-07H4.21628C4.51301 -1.41445e-05 4.78002 -2.91844e-05 5.00207 0.0184058C5.23993 0.0381608 5.49252 0.0828909 5.73933 0.211103C6.08175 0.388996 6.36098 0.668221 6.53888 1.01068C6.66713 1.25749 6.71183 1.51007 6.73163 1.74794C6.75 1.96998 6.75 2.23699 6.75 2.53371V5.71629C6.75 6.01305 6.75 6.28005 6.73163 6.50205C6.71183 6.73995 6.66713 6.99255 6.53888 7.2393C6.36098 7.58175 6.08175 7.86098 5.73933 8.03888C5.49252 8.16712 5.23993 8.21183 5.00207 8.23163C4.78003 8.25 4.51301 8.25 4.21629 8.25H2.53371C2.23699 8.25 1.96998 8.25 1.74794 8.23163C1.51008 8.21183 1.25749 8.16712 1.01068 8.03888C0.668221 7.86098 0.388996 7.58175 0.211103 7.2393C0.0828909 6.99255 0.0381608 6.73995 0.0184058 6.50205C-2.91844e-05 6.28005 -1.41445e-05 6.01298 8.55493e-07 5.71628V2.56125C8.55493e-07 2.55205 8.55493e-07 2.54288 8.55493e-07 2.53373C-1.41445e-05 2.237 -2.91844e-05 1.96998 0.0184058 1.74794C0.0381608 1.51007 0.0828909 1.25749 0.211103 1.01068C0.388996 0.668221 0.668221 0.388996 1.01068 0.211103C1.25749 0.0828909 1.51007 0.0381608 1.74794 0.0184058C1.96998 -2.91844e-05 2.237 -1.41445e-05 2.53373 8.55493e-07ZM1.70814 1.53973C1.7042 1.54116 1.70214 1.54223 1.70214 1.54223C1.63364 1.5778 1.5778 1.63364 1.54223 1.70214C1.54223 1.70214 1.54116 1.7042 1.53973 1.70814C1.53824 1.71224 1.53575 1.71984 1.53279 1.73221C1.52656 1.7582 1.51916 1.80109 1.51326 1.87208C1.50061 2.02449 1.5 2.22833 1.5 2.56125V5.68875C1.5 6.02168 1.50061 6.22552 1.51326 6.37792C1.51916 6.44895 1.52656 6.49178 1.53279 6.5178C1.53575 6.53018 1.53824 6.53775 1.53973 6.54187C1.54116 6.54577 1.54223 6.54788 1.54223 6.54788C1.5778 6.61635 1.63364 6.67222 1.70214 6.70778C1.70214 6.70778 1.7042 6.70882 1.70814 6.71025C1.71224 6.71175 1.71984 6.71422 1.73221 6.71723C1.7582 6.72345 1.80109 6.73088 1.87208 6.73672C2.02449 6.7494 2.22833 6.75 2.56125 6.75H4.18875C4.52168 6.75 4.72551 6.7494 4.87792 6.73672C4.94891 6.73088 4.99181 6.72345 5.0178 6.71723C5.03016 6.71422 5.03776 6.71175 5.04187 6.71025C5.04581 6.70882 5.04787 6.70778 5.04787 6.70778C5.11636 6.67222 5.1722 6.61635 5.20778 6.54788C5.20778 6.54788 5.20885 6.54577 5.21028 6.54187C5.21177 6.53775 5.21426 6.53018 5.21722 6.5178C5.22344 6.49178 5.23084 6.44895 5.23674 6.37792C5.2494 6.22552 5.25 6.02168 5.25 5.68875V2.56125C5.25 2.22833 5.2494 2.02449 5.23674 1.87208C5.23084 1.80109 5.22344 1.7582 5.21722 1.73221C5.21426 1.71984 5.21177 1.71224 5.21028 1.70814C5.20885 1.7042 5.20778 1.70214 5.20778 1.70214C5.1722 1.63364 5.11636 1.5778 5.04787 1.54223C5.04787 1.54223 5.04581 1.54116 5.04187 1.53973C5.03776 1.53824 5.03016 1.53575 5.0178 1.53279C4.99181 1.52656 4.94891 1.51916 4.87792 1.51326C4.72551 1.50061 4.52168 1.5 4.18875 1.5H2.56125C2.22833 1.5 2.02449 1.50061 1.87208 1.51326C1.80109 1.51916 1.7582 1.52656 1.73221 1.53279C1.71984 1.53575 1.71224 1.53824 1.70814 1.53973ZM10.7837 8.55493e-07H12.4663C12.763 -1.41445e-05 13.0301 -2.91844e-05 13.252 0.0184058C13.49 0.0381608 13.7425 0.0828909 13.9893 0.211103C14.3317 0.388996 14.611 0.668221 14.7889 1.01068C14.9171 1.25749 14.9618 1.51007 14.9816 1.74794C15 1.96999 15 2.237 15 2.53374V2.71626C15 3.013 15 3.28002 14.9816 3.50207C14.9618 3.73993 14.9171 3.99252 14.7889 4.23933C14.611 4.58179 14.3317 4.86101 13.9893 5.03891C13.7425 5.16711 13.49 5.21184 13.252 5.2316C13.0301 5.25004 12.763 5.25002 12.4663 5.25H10.7837C10.487 5.25002 10.2199 5.25004 9.99795 5.2316C9.76005 5.21184 9.50745 5.16711 9.2607 5.03891C8.91825 4.86101 8.63902 4.58179 8.46113 4.23933C8.33288 3.99252 8.28817 3.73993 8.26838 3.50207C8.25 3.28003 8.25 3.01301 8.25 2.71629V2.53371C8.25 2.23699 8.25 1.96998 8.26838 1.74794C8.28817 1.51008 8.33288 1.25749 8.46113 1.01068C8.63902 0.668221 8.91825 0.388996 9.2607 0.211103C9.50745 0.0828909 9.76005 0.0381608 9.99795 0.0184058C10.2199 -2.91844e-05 10.487 -1.41445e-05 10.7837 8.55493e-07ZM9.95813 1.53973C9.95422 1.54116 9.95212 1.54223 9.95212 1.54223C9.88365 1.5778 9.82778 1.63364 9.79222 1.70214C9.79222 1.70214 9.79117 1.7042 9.78975 1.70814C9.78825 1.71224 9.78578 1.71984 9.78277 1.73221C9.77655 1.7582 9.76912 1.80109 9.76328 1.87208C9.7506 2.02449 9.75 2.22833 9.75 2.56125V2.68875C9.75 3.02168 9.7506 3.22551 9.76328 3.37793C9.76912 3.44891 9.77655 3.49181 9.78277 3.5178C9.78578 3.53016 9.78825 3.53776 9.78975 3.54187C9.79117 3.54581 9.79222 3.54787 9.79222 3.54787C9.82778 3.61636 9.88365 3.6722 9.95212 3.70778C9.95212 3.70778 9.95422 3.70884 9.95813 3.71028C9.96225 3.71177 9.96982 3.71426 9.9822 3.71722C10.0082 3.72344 10.0511 3.73085 10.1221 3.73674C10.2745 3.7494 10.4783 3.75 10.8113 3.75H12.4387C12.7717 3.75 12.9755 3.7494 13.1279 3.73674C13.199 3.73085 13.2418 3.72344 13.2678 3.71722C13.2802 3.71426 13.2878 3.71177 13.2919 3.71028C13.2958 3.70884 13.2979 3.70778 13.2979 3.70778C13.3664 3.6722 13.4222 3.61636 13.4578 3.54787C13.4578 3.54787 13.4588 3.54581 13.4603 3.54187C13.4618 3.53776 13.4642 3.53016 13.4672 3.5178C13.4735 3.4918 13.4809 3.44891 13.4867 3.37793C13.4994 3.22551 13.5 3.02168 13.5 2.68875V2.56125C13.5 2.22833 13.4994 2.02449 13.4867 1.87208C13.4809 1.80109 13.4735 1.7582 13.4672 1.73221C13.4642 1.71984 13.4618 1.71224 13.4603 1.70814C13.4588 1.7042 13.4578 1.70214 13.4578 1.70214C13.4222 1.63364 13.3664 1.5778 13.2979 1.54223C13.2979 1.54223 13.2958 1.54116 13.2919 1.53973C13.2878 1.53824 13.2802 1.53575 13.2678 1.53279C13.2418 1.52656 13.199 1.51916 13.1279 1.51326C12.9755 1.50061 12.7717 1.5 12.4387 1.5H10.8113C10.4783 1.5 10.2745 1.50061 10.1221 1.51326C10.0511 1.51916 10.0082 1.52656 9.9822 1.53279C9.96982 1.53575 9.96225 1.53824 9.95813 1.53973ZM10.7837 6.75H12.4663C12.763 6.75 13.0301 6.75 13.252 6.76837C13.49 6.78818 13.7425 6.83288 13.9893 6.96112C14.3317 7.13903 14.611 7.41825 14.7889 7.7607C14.9171 8.00745 14.9618 8.26005 14.9816 8.49795C15 8.71995 15 8.98703 15 9.28372V12.4663C15 12.763 15 13.0301 14.9816 13.252C14.9618 13.49 14.9171 13.7425 14.7889 13.9893C14.611 14.3317 14.3317 14.611 13.9893 14.7889C13.7425 14.9171 13.49 14.9618 13.252 14.9816C13.0301 15 12.763 15 12.4663 15H10.7837C10.487 15 10.2199 15 9.99795 14.9816C9.76005 14.9618 9.50745 14.9171 9.2607 14.7889C8.91825 14.611 8.63902 14.3317 8.46113 13.9893C8.33288 13.7425 8.28817 13.49 8.26838 13.252C8.25 13.0301 8.25 12.7631 8.25 12.4663V9.28372C8.25 8.98703 8.25 8.71995 8.26838 8.49795C8.28817 8.26005 8.33288 8.00745 8.46113 7.7607C8.63902 7.41825 8.91825 7.13903 9.2607 6.96112C9.50745 6.83288 9.76005 6.78818 9.99795 6.76837C10.2199 6.75 10.487 6.75 10.7837 6.75ZM9.95813 8.28975C9.95422 8.29118 9.95212 8.29222 9.95212 8.29222C9.88365 8.32778 9.82778 8.38365 9.79222 8.45212C9.79222 8.45212 9.79117 8.45423 9.78975 8.45813C9.78825 8.46225 9.78578 8.46982 9.78277 8.4822C9.77655 8.50822 9.76912 8.55113 9.76328 8.62208C9.7506 8.77448 9.75 8.97832 9.75 9.31125V12.4387C9.75 12.7717 9.7506 12.9755 9.76328 13.1279C9.76912 13.199 9.77655 13.2418 9.78277 13.2678C9.78578 13.2802 9.78825 13.2878 9.78975 13.2919C9.79117 13.2958 9.79222 13.2979 9.79222 13.2979C9.82778 13.3664 9.88365 13.4222 9.95212 13.4578C9.95212 13.4578 9.95422 13.4588 9.95813 13.4603C9.96225 13.4618 9.96982 13.4642 9.9822 13.4672C10.0082 13.4735 10.0511 13.4809 10.1221 13.4867C10.2745 13.4994 10.4783 13.5 10.8113 13.5H12.4387C12.7717 13.5 12.9755 13.4994 13.1279 13.4867C13.199 13.4809 13.2418 13.4735 13.2678 13.4672C13.2802 13.4642 13.2878 13.4618 13.2919 13.4603C13.2958 13.4588 13.2979 13.4578 13.2979 13.4578C13.3664 13.4222 13.4222 13.3664 13.4578 13.2979C13.4578 13.2979 13.4588 13.2958 13.4603 13.2919C13.4618 13.2878 13.4642 13.2802 13.4672 13.2678C13.4735 13.2418 13.4809 13.199 13.4867 13.1279C13.4994 12.9755 13.5 12.7717 13.5 12.4387V9.31125C13.5 8.97832 13.4994 8.77448 13.4867 8.62208C13.4809 8.55113 13.4735 8.50822 13.4672 8.4822C13.4642 8.46982 13.4618 8.46225 13.4603 8.45813C13.4588 8.45423 13.4578 8.45212 13.4578 8.45212C13.4222 8.38365 13.3664 8.32778 13.2979 8.29222C13.2979 8.29222 13.2958 8.29118 13.2919 8.28975C13.2878 8.28825 13.2802 8.28578 13.2678 8.28277C13.2418 8.27655 13.199 8.26912 13.1279 8.26328C12.9755 8.2506 12.7717 8.25 12.4387 8.25H10.8113C10.4783 8.25 10.2745 8.2506 10.1221 8.26328C10.0511 8.26912 10.0082 8.27655 9.9822 8.28277C9.96982 8.28578 9.96225 8.28825 9.95813 8.28975ZM2.53371 9.75H4.21629C4.51301 9.75 4.78003 9.75 5.00207 9.76837C5.23993 9.78817 5.49252 9.83288 5.73933 9.96112C6.08175 10.139 6.36098 10.4183 6.53888 10.7607C6.66713 11.0075 6.71183 11.2601 6.73163 11.498C6.75 11.72 6.75 11.987 6.75 12.2837V12.4663C6.75 12.7631 6.75 13.0301 6.73163 13.252C6.71183 13.49 6.66713 13.7425 6.53888 13.9893C6.36098 14.3317 6.08175 14.611 5.73933 14.7889C5.49252 14.9171 5.23993 14.9618 5.00207 14.9816C4.78002 15 4.513 15 4.21626 15H2.53374C2.237 15 1.96999 15 1.74794 14.9816C1.51007 14.9618 1.25749 14.9171 1.01068 14.7889C0.668221 14.611 0.388996 14.3317 0.211103 13.9893C0.0828909 13.7425 0.0381608 13.49 0.0184058 13.252C-2.91844e-05 13.0301 -1.41445e-05 12.763 8.55493e-07 12.4663V12.2837C-1.41445e-05 11.987 -2.91844e-05 11.72 0.0184058 11.498C0.0381608 11.2601 0.0828909 11.0075 0.211103 10.7607C0.388996 10.4183 0.668221 10.139 1.01068 9.96112C1.25749 9.83288 1.51008 9.78817 1.74794 9.76837C1.96998 9.75 2.23699 9.75 2.53371 9.75ZM1.70814 11.2897C1.7042 11.2912 1.70214 11.2922 1.70214 11.2922C1.63364 11.3278 1.5778 11.3837 1.54223 11.4521C1.54223 11.4521 1.54116 11.4542 1.53973 11.4581C1.53824 11.4622 1.53575 11.4698 1.53279 11.4822C1.52656 11.5082 1.51916 11.5511 1.51326 11.6221C1.50061 11.7745 1.5 11.9783 1.5 12.3113V12.4387C1.5 12.7717 1.50061 12.9755 1.51326 13.1279C1.51916 13.199 1.52656 13.2418 1.53279 13.2678C1.53575 13.2802 1.53824 13.2878 1.53973 13.2919C1.54116 13.2958 1.54223 13.2979 1.54223 13.2979C1.5778 13.3664 1.63364 13.4222 1.70214 13.4578C1.70214 13.4578 1.7042 13.4588 1.70814 13.4603C1.71224 13.4618 1.71984 13.4642 1.73221 13.4672C1.7582 13.4735 1.80109 13.4809 1.87208 13.4867C2.02449 13.4994 2.22833 13.5 2.56125 13.5H4.18875C4.52168 13.5 4.72551 13.4994 4.87792 13.4867C4.94891 13.4809 4.9918 13.4735 5.0178 13.4672C5.03016 13.4642 5.03776 13.4618 5.04187 13.4603C5.04581 13.4588 5.04787 13.4578 5.04787 13.4578C5.11636 13.4222 5.1722 13.3664 5.20778 13.2979C5.20778 13.2979 5.20885 13.2958 5.21028 13.2919C5.21177 13.2878 5.21426 13.2802 5.21722 13.2678C5.22344 13.2418 5.23084 13.199 5.23674 13.1279C5.2494 12.9755 5.25 12.7717 5.25 12.4387V12.3113C5.25 11.9783 5.2494 11.7745 5.23674 11.6221C5.23084 11.5511 5.22344 11.5082 5.21722 11.4822C5.21426 11.4698 5.21177 11.4622 5.21028 11.4581C5.20885 11.4542 5.20778 11.4521 5.20778 11.4521C5.1722 11.3837 5.11636 11.3278 5.04787 11.2922C5.04787 11.2922 5.04581 11.2912 5.04187 11.2897C5.03776 11.2882 5.03016 11.2858 5.0178 11.2828C4.99181 11.2765 4.94891 11.2691 4.87792 11.2633C4.72551 11.2506 4.52168 11.25 4.18875 11.25H2.56125C2.22833 11.25 2.02449 11.2506 1.87208 11.2633C1.80109 11.2691 1.7582 11.2765 1.73221 11.2828C1.71984 11.2858 1.71224 11.2882 1.70814 11.2897Z"
                    fill="#767676"
                  />
                </svg>
              </button>
            </div>
          </div>
        </div>

        {viewMode === "list" ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-[#Eaeaea]/60">
                <tr>
                  <th className="pl-2 w-8 py-1.5 text-right">
                    <img
                      src="/images/icon/customize-icon.svg"
                      alt="customize"
                      className="w-3 h-3 cursor-pointer"
                    />
                  </th>
                  <SortableHeader
                    field="startDate"
                    currentSort={sortField}
                    onSort={handleSort}
                  >
                    Date
                  </SortableHeader>
                  <th className="px-2 py-1.5 text-left relative">
                    <button
                      className="flex items-center space-x-1 text-sm 2xl:text-base font-normal text-[#2D2D2D] hover:text-black"
                      onClick={() =>
                        setIsFilterDropdownOpen(!isFilterDropdownOpen)
                      }
                    >
                      <span>{filterColumnLabel}</span>
                      <ChevronDown className="w-3 h-3 text-[#2D2D2D]" />
                    </button>
                    {isFilterDropdownOpen && (
                      <div className="absolute top-full left-0 mt-1 w-32 bg-white border border-gray-200 shadow-lg rounded z-10">
                        {["All", "Employee Name", "Vendor"].map((opt) => (
                          <div
                            key={opt}
                            className="px-3 py-1.5 text-sm hover:bg-gray-100 cursor-pointer text-[#2D2D2D] font-normal"
                            onClick={() => {
                              setFilterColumnLabel(opt);
                              setIsFilterDropdownOpen(false);
                            }}
                          >
                            {opt}
                          </div>
                        ))}
                      </div>
                    )}
                  </th>
                  <th className="px-2 py-1.5 text-left text-sm 2xl:text-base font-normal text-[#2D2D2D]">
                    Sign In
                  </th>
                  <th className="px-2 py-1.5 text-left text-sm 2xl:text-base font-normal text-[#2D2D2D]">
                    Sign Out
                  </th>
                  <SortableHeader
                    field="siteId"
                    currentSort={sortField}
                    onSort={handleSort}
                  >
                    Site ID
                  </SortableHeader>
                  <th className="px-2 py-1.5 text-left text-sm 2xl:text-base font-normal text-[#2D2D2D]">
                    Visit No.
                  </th>
                  <th className="px-2 py-1.5 text-left text-sm 2xl:text-base font-normal text-[#2D2D2D]">
                    PO Number
                  </th>
                  <SortableHeader
                    field="project"
                    currentSort={sortField}
                    onSort={handleSort}
                  >
                    Project
                  </SortableHeader>
                  <th className="px-2 py-1.5 text-left text-sm 2xl:text-base font-normal text-[#2D2D2D]">
                    Type
                  </th>
                  <th className="px-2 py-1.5 text-left text-sm 2xl:text-base font-normal text-[#2D2D2D]">
                    Status
                  </th>
                  <th className="px-2 py-1.5 text-left w-10">
                    <div className="flex items-center">
                      {isSearchOpen ? (
                        <div className="flex items-center bg-white border border-gray-300 rounded px-1">
                          <input
                            autoFocus
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            onBlur={() =>
                              !searchQuery && setIsSearchOpen(false)
                            }
                            className="w-24 text-xs outline-none py-0.5"
                          />
                          <Search
                            className="w-3 h-3 text-gray-500 ml-1 cursor-pointer"
                            onClick={() => setIsSearchOpen(false)}
                          />
                        </div>
                      ) : (
                        <Search
                          className="w-3.5 h-3.5 text-[#2D2D2D] cursor-pointer hover:text-black"
                          onClick={() => setIsSearchOpen(true)}
                        />
                      )}
                    </div>
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-[#f1f1f1]">
                {loading ? (
                  <tr>
                    <td colSpan={12} className="text-center py-4">
                      Loading...
                    </td>
                  </tr>
                ) : (
                  filteredTasks.map((task: any) => {
                    const isExpanded = expandedRowIds.has(task.id);
                    return (
                      <React.Fragment key={task.id}>
                        <tr className="hover:bg-gray-50 transition-colors">
                          <td className="pl-2 py-1.5 text-right">
                            <button
                              onClick={() => toggleRow(task.id)}
                              className={`w-4 h-4 rounded text-white flex items-center justify-center ${isExpanded ? "bg-red-500 hover:bg-red-600" : "bg-green-500 hover:bg-green-600"}`}
                            >
                              {isExpanded ? (
                                <Minus className="w-3 h-3" />
                              ) : (
                                <Plus className="w-3 h-3" />
                              )}
                            </button>
                          </td>
                          <td className="px-2 py-1.5 text-sm text-[#000000]">
                            {highlightMatch(task.startDate)}
                          </td>
                          <td className="px-2 py-1.5 text-sm text-[#5c5c5c]">
                            {highlightMatch(task.employee)}
                          </td>
                          <td className="px-2 py-1.5 text-sm text-[#5c5c5c]">
                            {task.signIn}
                          </td>
                          <td className="px-2 py-1.5 text-sm text-[#5c5c5c]">
                            {task.signOut}
                          </td>
                          <td className="px-2 py-1.5 text-sm text-[#5c5c5c]">
                            {highlightMatch(task.siteId)}
                          </td>
                          <td className="px-2 py-1.5 text-sm text-[#5c5c5c]">
                            {task.visitNo}
                          </td>
                          <td className="px-2 py-1.5 text-sm text-[#5c5c5c]">
                            {task.poNumber}
                          </td>
                          <td className="px-2 py-1.5 text-sm text-[#5c5c5c]">
                            {highlightMatch(task.project)}
                          </td>
                          <td className="px-2 py-1.5 text-sm text-[#5c5c5c]">
                            {task.typeDisplay}
                          </td>
                          <td
                            className={`px-2 py-1.5 text-sm mt-1 ${getStatusStyle(task.mainTypeStatus)}`}
                          >
                            {task.mainTypeStatus}
                          </td>
                          <td
                            className={`px-2 py-1.5 ${isExpanded ? "w-25" : ""}`}
                          ></td>
                        </tr>

                        {/* --- EXPANDED ROW --- */}
                        {isExpanded && (
                          <tr className="bg-white">
                            <td
                              colSpan={12}
                              className="px-0 py-0 border-t border-gray-100"
                            >
                              <div className="w-full">
                                {task.allSubTypes.length > 0 ? (
                                  task.allSubTypes.map((sub: any) => (
                                    <div
                                      key={sub.id}
                                      className="flex items-center py-2 border-b border-gray-100 last:border-b-0 hover:bg-gray-50/50"
                                    >
                                      <div className="w-[72.5%] shrink-0"></div>
                                      <div className="w-[8%] shrink-0 px-2 flex items-center gap-1">
                                        {(sub.status === "WIP" ||
                                          sub.status === "REJECTED") && (
                                          <input
                                            type="checkbox"
                                            className="w-3.5 h-3.5 text-blue-600 rounded border-gray-300 focus:ring-blue-500 cursor-pointer"
                                          />
                                        )}
                                        <span className="text-sm text-[#5C5C5C] leading-tight">
                                          {sub.name}
                                        </span>
                                      </div>
                                      <div
                                        className={`flex-1 px-2 relative ml-[6px] flex items-center text-sm ${getStatusStyle(sub.status)}`}
                                      >
                                        {" "}
                                        {sub.status}
                                      </div>
                                      <div className="flex-1 px-2 relative ml-5 flex items-center gap-4">
                                        {(sub.status === "WIP" ||
                                          sub.status === "REJECTED") && (
                                          <button
                                            onClick={(e) =>
                                              handleReassignClick(e, sub)
                                            }
                                            className="flex items-center gap-1 text-blue-600 hover:text-blue-800 transition-colors"
                                          >
                                            <svg
                                              width="11"
                                              height="12"
                                              viewBox="0 0 11 12"
                                              fill="none"
                                              xmlns="http://www.w3.org/2000/svg"
                                            >
                                              <path
                                                fill-rule="evenodd"
                                                clip-rule="evenodd"
                                                d="M3.79736 1.29105C3.79335 1.46253 3.82226 1.54505 3.97128 1.54525H7.55621C8.20533 1.59613 8.78628 1.76712 9.27739 2.10032C9.6184 2.33167 9.86723 2.60647 10.055 2.91106C10.3882 3.45177 10.5765 4.23146 10.6785 4.86094C10.7224 5.13311 10.743 5.3875 10.696 5.50547C10.6738 5.56103 10.6409 5.59853 10.5961 5.61631C10.3496 5.71504 10.0891 5.37568 9.95023 5.21328C9.28911 4.44005 8.32818 4.12013 7.19518 4.06007H3.91786C3.80058 4.08038 3.75898 4.1671 3.7707 4.30089V5.22383C3.76386 5.53057 3.60917 5.63496 3.30254 5.53144L0.480586 3.31691L0.203049 3.09904L0.132054 3.04338C-0.0947998 2.83938 -0.00153888 2.65364 0.202073 2.49329L0.417501 2.32376L3.12158 0.19516C3.45156 -0.0647011 3.79736 -0.134232 3.79736 0.425822V1.29105ZM6.93776 10.7088C6.94176 10.5373 6.91296 10.4547 6.76393 10.4545H3.179C2.52989 10.4037 1.94893 10.2328 1.45782 9.89948C1.11466 9.66667 0.86486 9.39001 0.676776 9.08327C0.336447 8.528 0.114573 7.6242 0.0331288 6.97557C0.00715244 6.76864 0.00178139 6.58827 0.0392811 6.49443C0.0614489 6.43886 0.0944564 6.40136 0.139085 6.38349C0.385567 6.28476 0.646112 6.62411 0.784978 6.78651C1.4462 7.55975 2.40713 7.87967 3.54013 7.93973H6.81745C6.93463 7.91951 6.97633 7.8327 6.96461 7.69891V6.77597C6.97145 6.46923 7.12614 6.36484 7.43278 6.46835L10.2546 8.68288L10.5323 8.90075L10.6033 8.95642C10.8301 9.16042 10.7368 9.34616 10.5331 9.50651L10.3178 9.67604L7.61383 11.8046C7.28375 12.0645 6.93795 12.134 6.93795 11.574V10.7088H6.93776Z"
                                                fill="#3A5DCF"
                                              />
                                            </svg>

                                            <span className="text-sm font-medium">
                                              Reassign
                                            </span>
                                          </button>
                                        )}
                                      </div>
                                    </div>
                                  ))
                                ) : (
                                  <div className="py-2 text-center text-gray-500 text-sm">
                                    No activity types found.
                                  </div>
                                )}
                              </div>
                            </td>
                          </tr>
                        )}
                      </React.Fragment>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="bg-[#F8F9FC] p-4 min-h-[400px]">
            {/* Grid View Content */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-2">
              {filteredTasks.map((task: any) => (
                <div
                  key={task.id}
                  className="bg-white rounded-lg p-2 shadow-sm border border-gray-100 flex flex-col"
                >
                  <div className="flex justify-between items-start">
                    <h4 className="font-bold text-gray-800 text-sm">
                      SiteID {task.siteId}
                    </h4>
                    <MoreVertical className="w-4 h-4 text-gray-400 cursor-pointer" />
                  </div>
                  <div>
                    <span className="text-blue-500 text-xs font-medium">
                      {task.typeDisplay}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 mt-1">
                    <div className="border border-gray-300 rounded-full px-2 py-[0.5px] text-[10px] text-gray-600">
                      Date: {task.startDate}
                    </div>
                    <div className="bg-[#FEF9C3] text-[#CA8A04] border border-[#FEF08A] rounded-2xl px-2 py-[0.5px] text-[10px]">
                      High
                    </div>
                  </div>
                  <div className="flex justify-between items-center mt-2 pt-2 border-t border-gray-50">
                    <div className="flex -space-x-2">
                      <div className="w-6 h-6 rounded-full bg-gray-200 border border-white text-center">
                        A
                      </div>
                      <div className="w-6 h-6 rounded-full bg-gray-300 border border-white text-center">
                        N
                      </div>
                    </div>
                    <button className="text-[#16A34A] border border-[#16A34A] hover:bg-green-50 px-3 py-0.5 rounded-full text-[10px] font-medium">
                      Accept
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className=" border-t border-b border-[#f1f1f1] bg-white rounded-b-lg">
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
      </div>
    </div>
  );
};

// --- Icons (Keep existing icons) ---
// Note: Omitting icon code blocks for brevity as they are unchanged from your original input.
// Please ensure SuccessCheckIcon, TotalTasksIcon, PendingIcon, InProgressIcon, CompletedIcon,
// SortableHeader, and SummaryCard are present here.

const SuccessCheckIcon = () => (
  <svg
    width="80"
    height="80"
    viewBox="0 0 100 100"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <circle
      cx="50"
      cy="50"
      r="45"
      stroke="#E0E7FF"
      strokeWidth="2"
      fill="white"
    />
    <path
      d="M30 50L45 65L70 35"
      stroke="#0055D4"
      strokeWidth="8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M70 35L80 25"
      stroke="#F59E0B"
      strokeWidth="4"
      strokeLinecap="round"
      opacity="0.5"
    />
    <circle cx="75" cy="30" r="3" fill="#F59E0B" />
    <path
      d="M35 65L25 75"
      stroke="#F59E0B"
      strokeWidth="4"
      strokeLinecap="round"
      opacity="0.5"
    />
  </svg>
);

const TotalTasksIcon = () => (
  <svg
    width="30"
    height="30"
    viewBox="0 0 30 30"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M24.9992 24.0764H13.6617C13.0992 24.0764 12.6367 23.6139 12.6367 23.0514C12.6367 22.4889 13.0992 22.0264 13.6617 22.0264H24.9992C25.5617 22.0264 26.0242 22.4889 26.0242 23.0514C26.0242 23.6264 25.5617 24.0764 24.9992 24.0764Z"
      fill="#FF9500"
    />
    <path
      d="M24.9992 16.2102H13.6617C13.0992 16.2102 12.6367 15.7477 12.6367 15.1852C12.6367 14.6227 13.0992 14.1602 13.6617 14.1602H24.9992C25.5617 14.1602 26.0242 14.6227 26.0242 15.1852C26.0242 15.7477 25.5617 16.2102 24.9992 16.2102Z"
      fill="#FF9500"
    />
    <path
      d="M24.9992 8.33906H13.6617C13.0992 8.33906 12.6367 7.87656 12.6367 7.31406C12.6367 6.75156 13.0992 6.28906 13.6617 6.28906H24.9992C25.5617 6.28906 26.0242 6.75156 26.0242 7.31406C26.0242 7.87656 25.5617 8.33906 24.9992 8.33906Z"
      fill="#FF9500"
    />
    <path
      d="M6.13711 10.0398C5.86211 10.0398 5.59961 9.92733 5.41211 9.73983L4.27461 8.60235C3.87461 8.20235 3.87461 7.55233 4.27461 7.15233C4.67461 6.75233 5.32461 6.75233 5.72461 7.15233L6.13711 7.56485L8.81211 4.88983C9.21211 4.48985 9.86211 4.48985 10.2621 4.88983C10.6621 5.28985 10.6621 5.93985 10.2621 6.33985L6.86211 9.73983C6.66211 9.92733 6.41211 10.0398 6.13711 10.0398Z"
      fill="#FF9500"
    />
    <path
      d="M6.13711 17.9109C5.87461 17.9109 5.61211 17.8109 5.41211 17.6109L4.27461 16.4735C3.87461 16.0735 3.87461 15.4235 4.27461 15.0235C4.67461 14.6235 5.32461 14.6235 5.72461 15.0235L6.13711 15.436L8.81211 12.7609C9.21211 12.361 9.86211 12.361 10.2621 12.7609C10.6621 13.161 10.6621 13.8109 10.2621 14.2109L6.86211 17.6109C6.66211 17.8109 6.39961 17.9109 6.13711 17.9109Z"
      fill="#FF9500"
    />
    <path
      d="M6.13711 25.411C5.87461 25.411 5.61211 25.311 5.41211 25.111L4.27461 23.9735C3.87461 23.5735 3.87461 22.9235 4.27461 22.5235C4.67461 22.1235 5.32461 22.1235 5.72461 22.5235L6.13711 22.936L8.81211 20.2608C9.21211 19.861 9.86211 19.861 10.2621 20.2608C10.6621 20.661 10.6621 21.311 10.2621 21.711L6.86211 25.111C6.66211 25.311 6.39961 25.411 6.13711 25.411Z"
      fill="#FF9500"
    />
  </svg>
);

const PendingIcon = () => (
  <svg
    width="30"
    height="30"
    viewBox="0 0 30 30"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M5.36084 4.2834H22.5036V16.0692H24.6464V2.14062H3.21777V27.8548H14.9998V25.712H5.36084V4.2834Z"
      fill="#1455B2"
    />
    <path
      d="M7.50391 6.42578H20.3611V8.56855H7.50391V6.42578ZM7.50391 10.7116H18.2181V12.8544H7.50391V10.7116ZM7.50391 14.9972H13.9325V17.1399H7.50391V14.9972ZM21.4322 17.1402C18.4735 17.1402 16.075 19.5388 16.075 22.4975C16.075 25.4562 18.4735 27.8547 21.4322 27.8547C24.3909 27.8547 26.7895 25.4562 26.7895 22.4975C26.7895 19.5388 24.3912 17.1402 21.4322 17.1402ZM21.4322 25.7116C19.6598 25.7116 18.2181 24.2696 18.2181 22.4975C18.2181 20.725 19.6601 19.2833 21.4322 19.2833C23.2047 19.2833 24.6464 20.7253 24.6464 22.4975C24.6467 24.2696 23.2047 25.7116 21.4322 25.7116Z"
      fill="#1455B2"
    />
    <path
      d="M22.2361 20.2754H20.6289V22.8321L22.6618 24.8466L23.793 23.7052L22.2361 22.1624V20.2754Z"
      fill="#1455B2"
    />
  </svg>
);

const InProgressIcon = () => (
  <svg
    width="25"
    height="25"
    viewBox="0 0 25 25"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M23.9582 25H1.0415V22.9167H3.5415C1.87484 17.7083 5.20817 15.625 7.39567 14.1667C8.33317 13.5417 9.27067 13.0208 9.27067 12.5C9.27067 11.9792 8.33317 11.3542 7.39567 10.8333C5.20817 9.375 1.87484 7.39583 3.5415 2.08333H1.0415V0H23.9582V2.08333H21.4582C23.1248 7.29167 19.7915 9.375 17.604 10.8333C16.5623 11.3542 15.6248 11.9792 15.6248 12.5C15.6248 13.0208 16.5623 13.6458 17.4998 14.1667C19.6873 15.625 23.0207 17.7083 21.354 22.9167H23.9582V25ZM5.83317 22.9167H19.1665C20.8332 18.75 18.6457 17.3958 16.4582 15.9375C14.9998 15.1042 13.5415 14.1667 13.5415 12.5C13.5415 10.8333 14.9998 9.89583 16.4582 9.0625C18.6457 7.60417 20.8332 6.25 19.1665 2.08333H5.83317C4.1665 6.25 6.354 7.60417 8.5415 9.0625C9.99984 9.89583 11.4582 10.8333 11.4582 12.5C11.4582 14.1667 9.99984 15.1042 8.5415 15.9375C6.354 17.3958 4.1665 18.75 5.83317 22.9167Z"
      fill="#D5607F"
    />
    <path
      d="M17.4999 23.9583H7.29155C6.97905 22.3958 7.49988 21.4583 9.68738 19.4792C10.5207 18.75 11.5624 17.9167 12.4999 16.5625C13.5415 17.8125 14.5832 18.75 15.3124 19.4792C17.4999 21.5625 18.0207 21.875 17.4999 23.9583Z"
      fill="#D5607F"
    />
    <path
      d="M9.79167 6.25C9.06251 7.60417 9.06251 7.60417 10.7292 8.4375C11.25 8.64583 11.875 8.95833 12.3958 9.375C12.9167 8.95833 13.6458 8.64583 14.0625 8.4375C15.8333 7.60417 15.8333 7.60417 15.1042 6.25"
      fill="#D5607F"
    />
  </svg>
);

const CompletedIcon = () => (
  <svg
    width="30"
    height="30"
    viewBox="0 0 30 30"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M10 2.5H20C21.9891 2.5 23.8968 3.29018 25.3033 4.6967C26.7098 6.10322 27.5 8.01088 27.5 10V20C27.5 21.9891 26.7098 23.8968 25.3033 25.3033C23.8968 26.7098 21.9891 27.5 20 27.5H10C8.01088 27.5 6.10322 26.7098 4.6967 25.3033C3.29018 23.8968 2.5 21.9891 2.5 20L2.5 10C2.5 8.01088 3.29018 6.10322 4.6967 4.6967C6.10322 3.29018 8.01088 2.5 10 2.5ZM10 5C8.67392 5 7.40215 5.52678 6.46447 6.46447C5.52678 7.40215 5 8.67392 5 10V20C5 21.3261 5.52678 22.5978 6.46447 23.5355C7.40215 24.4732 8.67392 25 10 25H20C21.3261 25 22.5978 24.4732 23.5355 23.5355C24.4732 22.5978 25 21.3261 25 20V10C25 8.67392 24.4732 7.40215 23.5355 6.46447C22.5978 5.52678 21.3261 5 20 5H10ZM17.5 13.75H21.25C21.5815 13.75 21.8995 13.8817 22.1339 14.1161C22.3683 14.3505 22.5 14.6685 22.5 15C22.5 15.3315 22.3683 15.6495 22.1339 15.8839C21.8995 16.1183 21.5815 16.25 21.25 16.25H17.5C17.1685 16.25 16.8505 16.1183 16.6161 15.8839C16.3817 15.6495 16.25 15.3315 16.25 15C16.25 14.6685 16.3817 14.3505 16.6161 14.1161C16.8505 13.8817 17.1685 13.75 17.5 13.75ZM15 18.75H21.25C21.5815 18.75 21.8995 18.8817 22.1339 19.1161C22.3683 19.3505 22.5 19.6685 22.5 20C22.5 20.3315 22.3683 20.6495 22.1339 20.8839C21.8995 21.1183 21.5815 21.25 21.25 21.25H15C14.6685 21.25 14.3505 21.1183 14.1161 20.8839C13.8817 20.6495 13.75 20.3315 13.75 20C13.75 19.6685 13.8817 19.3505 14.1161 19.1161C14.3505 18.8817 14.6685 18.75 15 18.75ZM15 8.75H21.25C21.5815 8.75 21.8995 8.8817 22.1339 9.11612C22.3683 9.35054 22.5 9.66848 22.5 10C22.5 10.3315 22.3683 10.6495 22.1339 10.8839C21.8995 11.1183 21.5815 11.25 21.25 11.25H15C14.6685 11.25 14.3505 11.1183 14.1161 10.8839C13.8817 10.6495 13.75 10.3315 13.75 10C13.75 9.66848 13.8817 9.35054 14.1161 9.11612C14.3505 8.8817 14.6685 8.75 15 8.75ZM9.785 15.3037L12.4375 12.65C12.5536 12.5339 12.6915 12.4419 12.8432 12.3791C12.9949 12.3163 13.1575 12.2841 13.3217 12.2841C13.4859 12.2842 13.6484 12.3166 13.8001 12.3795C13.9518 12.4423 14.0896 12.5345 14.2056 12.6506C14.3217 12.7668 14.4137 12.9046 14.4765 13.0563C14.5393 13.208 14.5716 13.3706 14.5715 13.5348C14.5714 13.699 14.539 13.8616 14.4762 14.0132C14.4133 14.1649 14.3211 14.3027 14.205 14.4187L10.67 17.9537C10.5539 18.07 10.416 18.1622 10.2643 18.2251C10.1126 18.288 9.94989 18.3204 9.78562 18.3204C9.62135 18.3204 9.4587 18.288 9.30695 18.2251C9.1552 18.1622 9.01734 18.07 8.90125 17.9537L7.13375 16.1875C6.90605 15.9517 6.78006 15.636 6.78291 15.3082C6.78575 14.9805 6.91722 14.667 7.14898 14.4352C7.38074 14.2035 7.69425 14.072 8.022 14.0692C8.34974 14.0663 8.6655 14.1923 8.90125 14.42L9.785 15.3037Z"
      fill="#48952A"
    />
  </svg>
);

const SortableHeader = ({
  field,
  children,
  currentSort,
  onSort,
}: {
  field: SortField;
  children: React.ReactNode;
  currentSort: SortField | null;
  onSort: (f: SortField) => void;
}) => (
  <th
    className="px-2 py-2 text-left text-sm 2xl:text-base font-normal text-[#2D2D2D] cursor-pointer hover:text-black group"
    onClick={() => onSort(field)}
  >
    <div className="flex items-center space-x-1">
      <span>{children}</span>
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

const SummaryCard = ({
  icon,
  bg,
  title,
  count,
}: {
  icon: React.ReactNode;
  bg: string;
  title: string;
  count: number;
}) => (
  <div className="flex items-center gap-4">
    <div
      className={`w-12 h-12 ${bg} rounded-full flex items-center justify-center`}
    >
      {icon}
    </div>
    <div>
      <div className="text-base text-[#5C5C5C] font-normal mb-1">{title}</div>
      <div className="text-[22px] font-regular text-black">{count}</div>
    </div>
  </div>
);

export default TaskDashboard;
