"use client";
import React, {
  useState,
  useEffect,
  useMemo,
  useCallback,
  useRef,
} from "react";
import { useRouter } from "next/navigation";

import {
  useApprovalStatuses,
  useApproveAttendance,
  useAttendance,
  useAttendanceStatus,
  useCheckIn,
  useCheckOut,
} from "@/hooks/useAttendanceInfo";

import { toast } from "sonner";
import Pagination from "@/components/TableComponent/pagination";
import { useAuthSession } from "@/hooks/useAuthSession";
import { usePermissions } from "@/hooks/usePermissions";
import {
  approve,
  Attendance,
  create,
  Delete,
  edit,
  full_access,
  view,
} from "@/utils/routerConstant ";
import Breadcrumbs from "@/components/Breadcrumbs/Breadcrumb";
import { AttendanceHref, attendanceLabel } from "@/utils/breadCrumbsConstant";
import { formatTime } from "@/utils/helper";
import { format } from "path";

interface AttendanceRecord {
  id: number;
  date: string;
  employee_name: string;
  employee_id: number;
  clock_in: string;
  clock_out: string | null;
  working_hours: string;
  // apply_waiver: string;
  status: number;
  can_hr_mark_attendance: boolean;
}

interface User {
  name: string;
  phone: string;
  designation: string;
  reported_to: {
    name: string;
    avatar: string;
  };
  avatar_initials: string;
  circle: string;
}

interface ApprovalStatus {
  code: number;
  name: string;
}

type SortField =
  | "date"
  | "employee_name"
  | "clock_in"
  | "clock_out"
  | "working_hours"
  // | "apply_waiver"
  | "status";
type SortDirection = "asc" | "desc";

const AttendanceStatus: React.FC = () => {
  const { token, userInfo, status: sessionStatus } = useAuthSession();
  const { hasPermission } = usePermissions();

  // Permission checks
  const canView = hasPermission(Attendance, view);
  const canCreate = hasPermission(Attendance, create);
  const canEdit = hasPermission(Attendance, edit);
  const canDelete = hasPermission(Attendance, Delete);
  const canApprove = hasPermission(Attendance, approve);
  const hasFullAccess = hasPermission(Attendance, full_access);

  // Check if user has any permission to access this page
  const hasAnyAttendancePermission = useMemo(() => {
    return (
      canView ||
      canCreate ||
      canEdit ||
      canDelete ||
      canApprove ||
      hasFullAccess
    );
  }, [canView, canCreate, canEdit, canDelete, canApprove, hasFullAccess]);

  const router = useRouter();

  const [sortField, setSortField] = useState<SortField>("date");
  const [pageSize, setPageSize] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);

  const [isLoading, setIsLoading] = useState(false);
  const [hasCompletedDay, setHasCompletedDay] = useState(false);
  const [approvalStatuses, setApprovalStatuses] = useState<ApprovalStatus[]>(
    []
  );
  const [selectedStatuses, setSelectedStatuses] = useState<{
    [key: number]: number;
  }>({});
  const [remarks, setRemarks] = useState<{ [key: number]: string }>({});
  const [isAnimationReady, setIsAnimationReady] = useState(false);
  const [sortDirection, setSortDirection] = useState<SortDirection>("desc");

  const [isEntriesDropdownOpen, setIsEntriesDropdownOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const [isAttendanceDropdownOpen, setIsAttendanceDropdownOpen] =
    useState(false);
  const [selectedAttendance, setSelectedAttendance] =
    useState("Attendance Record");
  const [selectedColumns, setSelectedColumns] = useState<SortField[]>([
    "date",
    "employee_name",
    "clock_in",
    "clock_out",
    "working_hours",
    // "apply_waiver",
    "status",
  ]);

  const [selectedStatus, setSelectedStatus] = useState<string>("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalType, setModalType] = useState("success");
  const [showColumnModal, setShowColumnModal] = useState(false);
  const [tempColumns, setTempColumns] = useState<SortField[]>([]);

  const user: User = {
    name: "Vishal Kumar",
    phone: "+91 67686-52551",
    designation: "Technical",
    reported_to: {
      name: "Raghav Menon",
      avatar: "/api/placeholder/22/21",
    },
    avatar_initials: "VK",
    circle: "Circle-HP",
  };

  // Calendar state
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth());
  const [tempSelectedYear, setTempSelectedYear] = useState(
    new Date().getFullYear()
  );
  // Add this near your other useState declarations
  const [selectedRowId, setSelectedRowId] = useState<number | null>(null);
  const tableContainerRef = useRef<HTMLDivElement>(null);
  const [tempSelectedMonth, setTempSelectedMonth] = useState(
    new Date().getMonth()
  );

  // Current date for restrictions
  const currentYear = new Date().getFullYear();
  const currentMonth = new Date().getMonth();
  // Update TaskCard state

  // Simplified click handler

  // Close handler

  // Months array
  const months = [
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

  // Handle Apply button click
  const handleApplyDateSelection = () => {
    setSelectedYear(tempSelectedYear);
    setSelectedMonth(tempSelectedMonth);
    setIsCalendarOpen(false);
    setCurrentPage(1);
  };

  // Handle Cancel button click
  const handleCancelDateSelection = () => {
    setTempSelectedYear(selectedYear);
    setTempSelectedMonth(selectedMonth);
    setIsCalendarOpen(false);
  };

  // Initialize temp values when calendar opens
  useEffect(() => {
    if (isCalendarOpen) {
      setTempSelectedYear(selectedYear);
      setTempSelectedMonth(selectedMonth);
    }
  }, [isCalendarOpen, selectedYear, selectedMonth]);

  // Fetch approval statuses
  const {
    data: approvalStatusesData,
    isLoading: isApprovalStatusesLoading,
    refetch: refetchApprovalStatuses,
  } = useApprovalStatuses();

  useEffect(() => {
    if (approvalStatusesData?.data) {
      setApprovalStatuses(approvalStatusesData.data);
    }
  }, [approvalStatusesData]);

  // Map API status codes to display names
  const getStatusDisplay = (statusCode: number): string => {
    const statusMap: { [key: number]: string } = {
      0: "Required Action",
      1: "Present",
      2: "Absent",
      3: "Leave",
      4: "Idle",
      5: "Holiday",
      6: "Week Off",
    };
    return statusMap[statusCode] || "Required Action";
  };

  // Map API status codes to CSS classes
  const getStatusClasses = (statusCode: number): string => {
    const classMap: { [key: number]: string } = {
      0: "text-gray-600 border border-gray-300",
      1: "text-green-700 border border-green-300",
      2: "text-red-700 border border-red-300",
      3: "text-purple-700 border border-purple-300",
      4: "text-blue-700 border border-blue-300",
      5: "text-orange-700 border border-orange-300",
      6: "text-teal-700 border border-teal-300",
    };
    return classMap[statusCode] || "text-gray-600 border border-gray-300";
  };

  // Update the shouldShowDropdown function
  const shouldShowDropdown = (
    statusCode: number,
    record: AttendanceRecord
  ): boolean => {
    const originalStatus = (record as any).status;
    const currentSelectedStatus = selectedStatuses[record.id];

    if (currentSelectedStatus === undefined) {
      return originalStatus === 0;
    }

    return currentSelectedStatus === 0;
  };

  // Update the isStatusDisabled function
  const isStatusDisabled = (
    currentStatusCode: number,
    optionStatusCode: number,
    record: AttendanceRecord
  ): boolean => {
    const originalStatus = (record as any).status;

    if (
      selectedStatuses[record.id] !== undefined &&
      selectedStatuses[record.id] !== originalStatus
    ) {
      return optionStatusCode !== selectedStatuses[record.id];
    }

    return currentStatusCode === optionStatusCode;
  };

  // Get all available status options
  const getStatusOptions = () => {
    if (approvalStatuses.length === 0) {
      return [
        { code: 0, name: "Required Action" },
        { code: 1, name: "Present" },
        { code: 2, name: "Absent" },
        { code: 3, name: "Leave" },
        { code: 4, name: "Idle" },
        { code: 5, name: "Holiday" },
        { code: 6, name: "Week Off" },
      ];
    }

    return approvalStatuses.map((status) => {
      const displayNameMap: { [key: string]: string } = {
        NO_ACTION: "Required Action",
        P: "Present",
        A: "Absent",
        L: "Leave",
        IDLE: "Idle",
        H: "Holiday",
        WO: "Week Off",
      };

      return {
        ...status,
        name: displayNameMap[status.name] || status.name,
      };
    });
  };
  // Place this with your other useEffect hooks
  useEffect(() => {
    // Restore highlighted row from sessionStorage
    const savedRowId = sessionStorage.getItem("selectedAttendanceRow");

    if (savedRowId) {
      setSelectedRowId(parseInt(savedRowId));
    }
  }, []); // Empty dependency array = runs once on mount
  // Attendance status
  const {
    data: attendanceStatus,
    refetch: refetchAttendanceStatus,
    isLoading: isAttendanceStatusLoading,
  } = useAttendanceStatus(canView);

  // Determine checked-in and day completed status from API response
  const isCheckedIn =
    attendanceStatus?.code === 200 &&
    attendanceStatus?.data?.checked_in === true;
  const dayCompleted =
    attendanceStatus?.data?.checked_in === true &&
    attendanceStatus?.data?.checked_out === true;

  // Updated useAttendance hook with pagination
  const {
    data: attendanceData = {
      records: [],
      totalCount: 0,
      currentPage: 1,
      totalPages: 0,
      pageSize: 10,
    },
    refetch,
    isLoading: isAttendanceloading,
  } = useAttendance(selectedYear, selectedMonth + 1, {
    page: currentPage,
    page_size: pageSize,
    fetchAll: false,
  });

  // Extract records and pagination info
  const { records: attendanceRecords, totalCount, totalPages } = attendanceData;

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;

      // 1. Handle calendar close
      if (isCalendarOpen && !target.closest(".relative")) {
        setIsCalendarOpen(false);
      }

      // 2. Handle table selection clear (only if calendar is NOT open)
      if (
        !isCalendarOpen && // Don't clear selection when interacting with calendar
        tableContainerRef.current &&
        !tableContainerRef.current.contains(target) &&
        selectedRowId !== null
      ) {
        console.log("Click outside table - clearing selection");
        setSelectedRowId(null);
        sessionStorage.removeItem("selectedAttendanceRow");
        sessionStorage.removeItem("selectedRowTimestamp");
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isCalendarOpen, selectedRowId]); // Dependencies for both features

  // Handle approval submission
  const { mutate: approveAttendanceMutation } = useApproveAttendance({
    onSuccess: async (data) => {
      if (data.success && data.code === 200) {
        toast.success("Attendance approved successfully");
        await refetch();
      } else {
        toast.error(data.message || "Failed to approve attendance");
      }
    },
    onError: (error) => {
      toast.error(error.message || "Error approving attendance");
    },
  });

  const handleApproveAttendance = (attendanceId: number) => {
    if (sessionStatus !== "authenticated") {
      toast.error("Please wait or log in.");
      return;
    }

    if (!canApprove && !hasFullAccess) {
      toast.error("You don't have permission to approve attendance");
      return;
    }

    const selectedStatus = selectedStatuses[attendanceId];
    const remark = remarks[attendanceId] || "";

    const isRejectedStatus = selectedStatus === 3;

    if (isRejectedStatus && !remark.trim()) {
      toast.error("Remarks are required when marking as Leave.");
      return;
    }

    approveAttendanceMutation({
      attendanceId,
      status: selectedStatus,
      remarks: remark,
    });
  };

  // Add this new useEffect for completion checking
  useEffect(() => {
    if (attendanceRecords && attendanceRecords.length > 0) {
      checkTodayAttendanceCompletion();
    }
  }, [attendanceRecords]);

  const getCurrentLocation = (): Promise<{
    latitude: number;
    longitude: number;
  }> => {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error("Geolocation is not supported by this browser."));
        return;
      }

      navigator.geolocation.getCurrentPosition(
        (position) => {
          resolve({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          });
        },
        (error) => {
          console.warn(
            "Location access denied, using default coordinates:",
            error
          );
          resolve({
            latitude: 30.7333,
            longitude: 76.7794,
          });
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 60000,
        }
      );
    });
  };

  const { mutateAsync: checkIn, isPending } = useCheckIn({
    onSuccess: async (res) => {
      if (res.success && res.code === 200) {
        toast.success("Check-in marked successfully");
        await refetch();
        await refetchAttendanceStatus();
      } else {
        throw new Error(res.message);
      }
    },
    onError: (err) => {
      toast.error(err.message || "Failed to check in");
    },
  });
  // Add this useEffect to auto-clear highlight after 5 minutes

  const handleCheckIn = async () => {
    if (sessionStatus !== "authenticated") {
      toast.error("Please wait or log in.");
      return;
    }

    if (!canCreate && !hasFullAccess) {
      toast.error("You don't have permission to check in");
      return;
    }

    try {
      const location = await getCurrentLocation();
      if (!location?.latitude || !location?.longitude) {
        throw new Error("Could not fetch location");
      }
      await checkIn({
        latitude: location.latitude,
        longitude: location.longitude,
      });
    } catch (err) {
      console.error("Check-in failed:", err);
    }
  };

  const { mutateAsync: checkOut } = useCheckOut({
    onSuccess: async (data) => {
      if (data.success && data.code === 200) {
        toast.success("Check-out marked successfully");
        await refetch();
        await refetchAttendanceStatus();
      }
    },
    onError: (error) => {
      toast.error(error.message || "Error marking check-out");
    },
  });

  const handleCheckOut = async () => {
    if (sessionStatus !== "authenticated") {
      toast.error("Please wait or log in.");
      return;
    }

    if (!canCreate && !hasFullAccess) {
      toast.error("You don't have permission to check out");
      return;
    }

    try {
      const location = await getCurrentLocation();
      await checkOut({
        latitude: location.latitude,
        longitude: location.longitude,
      });
    } catch (err) {
      console.error("Check-out error:", err);
    }
  };

  const handleAttendanceClick = () => {
    if (dayCompleted) return;
    if (isCheckedIn) {
      handleCheckOut();
    } else {
      handleCheckIn();
    }
  };

  // Check if user has completed both check-in and check-out for today
  const checkTodayAttendanceCompletion = () => {
    if (
      !attendanceRecords ||
      !Array.isArray(attendanceRecords) ||
      attendanceRecords.length === 0
    ) {
      setHasCompletedDay(false);
      return;
    }

    const today = new Date();
    const todayString = today.toISOString().split("T")[0];

    const todayRecord = attendanceRecords.find((record) => {
      if (!record.date) return false;

      const recordDate = new Date(record.date);
      if (isNaN(recordDate.getTime())) {
        return false;
      }

      const recordDateString = recordDate.toISOString().split("T")[0];
      const hasClockOut =
        record.clock_out &&
        record.clock_out.trim() !== "" &&
        record.clock_out !== null;

      return recordDateString === todayString && hasClockOut;
    });

    setHasCompletedDay(!!todayRecord);
  };

  useEffect(() => {
    checkTodayAttendanceCompletion();
  }, [attendanceRecords]);

  const handleRowClick = (
    employeeId: number,
    date: string,
    recordId: number
  ) => {
    if (!canView && !hasFullAccess) {
      toast.error("You don't have permission to view attendance details");
      return;
    }

    // Save the clicked row to sessionStorage
    sessionStorage.setItem("selectedAttendanceRow", recordId.toString());

    // Update state immediately for instant feedback
    setSelectedRowId(recordId);

    // Navigate to detail page
    router.push(`/admin/attendance/${employeeId}?date=${date}`);
  };

  const handleStatusChange = (attendanceId: number, statusCode: number) => {
    if (!canApprove && !hasFullAccess) {
      toast.error("You don't have permission to update attendance status");
      return;
    }
    setSelectedStatuses((prev) => ({
      ...prev,
      [attendanceId]: statusCode,
    }));
  };

  const handleRemarkChange = (attendanceId: number, remark: string) => {
    setRemarks((prev) => ({
      ...prev,
      [attendanceId]: remark,
    }));
  };

  useEffect(() => {
    if (attendanceRecords && attendanceRecords.length > 0) {
      const initialStatuses: { [key: number]: number } = {};
      attendanceRecords.forEach((record) => {
        const apiStatus = (record as any).status;
        initialStatuses[record.id] = apiStatus;
      });
      setSelectedStatuses(initialStatuses);
    }
  }, [attendanceRecords]);

  const handleSort = useCallback(
    (field: SortField) => {
      const newDirection: SortDirection =
        sortField === field && sortDirection === "asc" ? "desc" : "asc";
      setSortField(field);
      setSortDirection(newDirection);
    },
    [sortField, sortDirection]
  );

  // Updated pagination handlers
  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const handlePageSizeChange = (size: number) => {
    setPageSize(size);
    setCurrentPage(1);
  };

  // No permissions state
  if (!hasAnyAttendancePermission) {
    return (
      <div className="min-h-screen w-full bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className=" flex items-center justify-center h-24 w-24 rounded-full bg-red-100 dark:bg-red-900 mb-4">
            <svg
              className="h-12 w-12 text-red-600 dark:text-red-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
              />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
            Access Denied
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mb-4 max-w-md">
            You don't have the necessary permissions to access the attendance
            management section. Please contact your administrator if you believe
            this is an error.
          </p>
          <button
            onClick={() => window.history.back()}
            className="bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700 transition-colors duration-200"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  if (sessionStatus === "loading") {
    return <div className="relative w-full h-full bg-white">Loading...</div>;
  }

  if (sessionStatus !== "authenticated") {
    return (
      <div className="flex items-center justify-center h-screen">
        Please log in.
      </div>
    );
  }

  // Memoize the sorted records - use the paginated data directly
  const sortedRecords = useMemo(() => {
    if (!attendanceRecords) return [];

    const recordsToSort = [...attendanceRecords];

    if (!sortField) return recordsToSort;

    return recordsToSort.sort((a, b) => {
      let aValue: string | number = (a as any)[sortField];
      let bValue: string | number = (b as any)[sortField];

      if (typeof aValue === "string" && typeof bValue === "string") {
        aValue = aValue.toLowerCase();
        bValue = bValue.toLowerCase();
      }

      if (aValue < bValue) return sortDirection === "asc" ? -1 : 1;
      if (aValue > bValue) return sortDirection === "asc" ? 1 : -1;
      return 0;
    });
  }, [attendanceRecords, sortField, sortDirection]);

  const [isYearDropdownOpen, setIsYearDropdownOpen] = useState(false);
  const [isMonthDropdownOpen, setIsMonthDropdownOpen] = useState(false);

  // Use the paginated data directly - no client-side slicing needed
  const currentRecords = sortedRecords;

  const SortableHeader = useCallback(
    ({ field, children }: { field: SortField; children: React.ReactNode }) => (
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
    ),
    [handleSort]
  );

  const ShimmerRow = () => (
    <tr>
      <td className="pl-2"></td>
      <td className="px-2 py-2">
        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse w-full"></div>
      </td>
      <td className="px-2 py-2">
        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse w-3/4"></div>
      </td>
      <td className="px-2 py-2">
        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse w-1/2"></div>
      </td>
      <td className="px-2 py-2">
        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse w-1/2"></div>
      </td>
      <td className="px-2 py-2">
        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse w-3/4"></div>
      </td>
      <td className="px-6 py-2">
        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse w-1/4"></div>
      </td>
      <td className="px-6 py-2">
        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse w-2/4"></div>
      </td>
    </tr>
  );

  const toggleAttendanceDropdown = () => {
    setIsAttendanceDropdownOpen(!isAttendanceDropdownOpen);
  };

  const handleAttendanceSelect = (value: string) => {
    setSelectedAttendance(value);
    setIsAttendanceDropdownOpen(false);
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

  const [selectedRecord, setSelectedRecord] = useState<AttendanceRecord | null>(
    null
  );

  const allColumns = useMemo(
    () => [
      {
        key: "date" as SortField,
        label: "Date",
        render: (record: AttendanceRecord) => highlightMatch(record.date),
      },
      {
        key: "employee_name" as SortField,
        label: "Employee Name",
        render: (record: AttendanceRecord) =>
          highlightMatch(record.employee_name),
      },
      // Update the clock_in column render function:
      {
        key: "clock_in" as SortField,
        label: "Clock In",
        render: (record: AttendanceRecord) => {
          const time = record.clock_in;
          if (!time || time.trim() === "") {
            return <span className="text-gray-400">-</span>;
          }
          return highlightMatch(formatTime(time));
        },
      },
      {
        key: "clock_out" as SortField,
        label: "Clock Out",
        render: (record: AttendanceRecord) => {
          const time = record.clock_out;
          if (!time || time.trim() === "" || time === null) {
            return <span className="text-gray-400">-</span>;
          }
          return highlightMatch(formatTime(time));
        },
      },
      {
        key: "working_hours" as SortField,
        label: "Working Hours",
        render: (record: AttendanceRecord) =>
          highlightMatch(record.working_hours),
      },
      // {
      //   key: "apply_waiver" as SortField,
      //   label: "Apply Waiver",
      //   render: (record: AttendanceRecord) => (
      //     <span>{highlightMatch(record.apply_waiver)}</span>
      //   ),
      // },
      {
        key: "status" as SortField,
        label: "Status",
        render: (record: AttendanceRecord) => {
          const currentStatus =
            selectedStatuses[record.id] !== undefined
              ? selectedStatuses[record.id]
              : (record as any).status;
          const originalStatus = (record as any).status;
          const isStatusChanged =
            selectedStatuses[record.id] !== undefined &&
            selectedStatuses[record.id] !== originalStatus;

          return (
            <div
              className="relative inline-block h-fit"
              onClick={(e) => e.stopPropagation()}
            >
              {(canApprove || hasFullAccess) &&
              shouldShowDropdown(currentStatus, record) ? (
                <div className="relative">
                  <select
                    value={currentStatus}
                    onChange={(e) => {
                      const newStatus = parseInt(e.target.value);
                      handleStatusChange(record.id, newStatus);
                      if (newStatus !== currentStatus) {
                        setSelectedRecord(record);
                        const newStatusName = getStatusDisplay(newStatus);
                        setSelectedStatus(newStatusName);
                        setIsModalOpen(true);
                      }
                    }}
                    onClick={(e) => e.stopPropagation()}
                    className={`pl-2  pr-6 text-sm font-medium rounded-full cursor-pointer 
                focus:outline-none transition-colors appearance-none 
                ${getStatusClasses(currentStatus)} bg-white hover:bg-gray-50`}
                  >
                    {getStatusOptions().map((status) => (
                      <option
                        key={status.code}
                        value={status.code}
                        disabled={isStatusDisabled(
                          currentStatus,
                          status.code,
                          record
                        )}
                        style={{ cursor: "pointer" }}
                        className={`${getStatusClasses(status.code)}`}
                      >
                        {getStatusDisplay(status.code)}
                      </option>
                    ))}
                  </select>
                  <div className="absolute pl-1 right-3 top-1/2 -translate-y-1/2 pointer-events-none">
                    <svg
                      className="w-2.5 h-2.5 "
                      viewBox="0 0 10 6"
                      fill="currentColor"
                    >
                      <polygon points="0,0 10,0 5,6" />
                    </svg>
                  </div>
                </div>
              ) : (
                <span
                  className={`px-2 h-fit text-sm font-medium rounded-full inline-block text-center ${getStatusClasses(currentStatus)} ${
                    isStatusChanged
                      ? "cursor-not-allowed opacity-80"
                      : "cursor-pointer"
                  }`}
                  title={isStatusChanged ? "Status already updated" : ""}
                >
                  {getStatusDisplay(currentStatus)}
                  {isStatusChanged && <span className="ml-1 text-sm">✓</span>}
                </span>
              )}
            </div>
          );
        },
      },
    ],
    [searchQuery, selectedStatuses, canApprove, hasFullAccess]
  );

  const handleModalSubmit = async () => {
    if (!selectedRecord || !selectedStatus) return;
    try {
      let statusCode: number;

      if (approvalStatuses.length > 0) {
        const status = approvalStatuses.find(
          (s) => getStatusDisplay(s.code) === selectedStatus
        );
        statusCode = status?.code || selectedRecord.status;
      } else {
        const fallbackMap: { [key: string]: number } = {
          "Required Action": 0,
          Present: 1,
          Absent: 2,
          Leave: 3,
          Idle: 4,
          Holiday: 5,
          "Week Off": 6,
        };
        statusCode = fallbackMap[selectedStatus] || selectedRecord.status;
      }

      await handleApproveAttendance(selectedRecord.id);
      if (typeof refetch === "function") {
        await refetch();
      }
      setIsModalOpen(false);
      setSelectedRecord(null);
      setSelectedStatus("");
      setRemarks((prev) => {
        const newRemarks = { ...prev };
        delete newRemarks[selectedRecord.id];
        return newRemarks;
      });
    } catch (err) {
      console.error("Error updating attendance:", err);
    }
  };

  useEffect(() => {
    if (showColumnModal) {
      setTempColumns([...selectedColumns]);
    }
  }, [showColumnModal, selectedColumns]);

  return (
    <div className="container bg-white dark:bg-gray-900 pb-1.5">
      <link
        rel="preload"
        href="/animations/loading-spinner.json"
        as="fetch"
        crossOrigin="anonymous"
      />

      {/* Header */}
      <div className="flex justify-between items-center mb-1 mt-[-10px]">
        <div className="flex items-center space-x-2">
          <div className="relative status-dropdown">
            <button
              onClick={toggleAttendanceDropdown}
              className="flex items-center space-x-2 text-xl 2xl:text-2xl font-medium text-black dark:text-gray-100 hover:text-gray-700 dark:hover:text-gray-300"
            >
              <span>{selectedAttendance}</span>
              {/* <svg
                className={`w-5 h-5 text-black transform transition-transform ${isAttendanceDropdownOpen ? "rotate-180" : ""}`}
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

            {/* {isAttendanceDropdownOpen && (
              <div className="absolute left-0 mt-1 w-48 bg-white dark:bg-gray-800 rounded-md shadow-lg border border-[#e3e3e3] dark:border-[#e5e5e5] z-50">
                <div className="py-1">
                  <button
                    onClick={() => handleAttendanceSelect("Attendance Record")}
                    className={`w-full text-left px-4 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-700 ${
                      selectedAttendance === "Attendance Record"
                        ? "bg-blue-50 dark:bg-blue-900 text-blue-700 dark:text-blue-300"
                        : "text-gray-700 dark:text-gray-300"
                    }`}
                  >
                    Attendance Record
                  </button>
                  <button
                    onClick={() => handleAttendanceSelect("Attendance Status")}
                    className={`w-full text-left px-4 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-700 ${
                      selectedAttendance === "Attendance Status"
                        ? "bg-blue-50 dark:bg-blue-900 text-blue-700 dark:text-blue-300"
                        : "text-gray-700 dark:text-gray-300"
                    }`}
                  >
                    Attendance Summary
                  </button>
                </div>
              </div>
            )} */}
          </div>
        </div>

        <div className="flex items-center space-x-1">
          {/* Calendar Picker */}

          <Breadcrumbs
            items={[{ label: attendanceLabel, href: AttendanceHref }]}
          />

          <div className="relative">
            <button
              onClick={() => setIsCalendarOpen(!isCalendarOpen)}
              className="px-2 py-0.5 flex bg-[#FAFAFA] items-center justify-center text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-[#e3e3e3] border border-gray-300 dark:border-gray-600 rounded-[3px] hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors duration-200"
              title="Select Month and Year"
            >
              <svg
                className="w-4 h-4 mr-1"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                />
              </svg>
              <span className="text-sm">
                {months[selectedMonth]} {selectedYear}
              </span>
            </button>

            {/* Calendar Dropdown */}
            {isCalendarOpen && (
              <div className="absolute left-0 top-full mt-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-md shadow-lg z-50 w-48 p-3">
                <div className="space-y-3">
                  {/* Year Selection */}
                  <div className="relative">
                    <label className="block text-xs 2xl:text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Year
                    </label>
                    <button
                      onClick={() => setIsYearDropdownOpen(!isYearDropdownOpen)}
                      className="flex items-center justify-between w-full px-2 py-1 text-xs 2xl:text-sm border border-gray-300 dark:border-gray-600 rounded cursor-pointer dark:bg-gray-700 dark:text-white"
                    >
                      <span>{tempSelectedYear}</span>
                      <svg
                        className={`w-3 h-3 text-gray-600 transform transition-transform ${isYearDropdownOpen ? "rotate-180" : ""}`}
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

                    {isYearDropdownOpen && (
                      <div className="absolute mt-1 w-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded shadow-lg max-h-40 overflow-y-auto z-50">
                        {Array.from({ length: 30 }, (_, i) => {
                          const year = currentYear - i;
                          return (
                            <button
                              key={year}
                              onClick={() => {
                                setTempSelectedYear(year);
                                setIsYearDropdownOpen(false);
                              }}
                              className={`block w-full text-left px-2 py-1 text-xs 2xl:text-sm cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700 ${
                                tempSelectedYear === year
                                  ? "bg-blue-50 dark:bg-blue-900 text-blue-600 dark:text-blue-300"
                                  : "text-gray-700 dark:text-gray-300"
                              }`}
                            >
                              {year}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Month Selection */}
                  <div className="relative">
                    <label className="block text-xs 2xl:text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Month
                    </label>
                    <button
                      onClick={() =>
                        setIsMonthDropdownOpen(!isMonthDropdownOpen)
                      }
                      className="flex items-center justify-between w-full px-2 py-1 text-xs 2xl:text-sm border border-gray-300 dark:border-gray-600 rounded cursor-pointer dark:bg-gray-700 dark:text-white"
                    >
                      <span>{months[tempSelectedMonth]}</span>
                      <svg
                        className={`w-3 h-3 text-gray-600 transform transition-transform ${isMonthDropdownOpen ? "rotate-180" : ""}`}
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

                    {isMonthDropdownOpen && (
                      <div className="absolute mt-1 w-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded shadow-lg max-h-40 overflow-y-auto z-50">
                        {months.map((month, index) => {
                          const isFutureMonth =
                            tempSelectedYear === currentYear &&
                            index > currentMonth;
                          return (
                            <button
                              key={month}
                              onClick={() => {
                                if (!isFutureMonth) {
                                  setTempSelectedMonth(index);
                                  setIsMonthDropdownOpen(false);
                                }
                              }}
                              disabled={isFutureMonth}
                              className={`block w-full text-left px-2 py-1 text-xs 2xl:text-sm cursor-pointer ${
                                isFutureMonth
                                  ? "text-gray-400 cursor-not-allowed"
                                  : "hover:bg-gray-100 dark:hover:bg-gray-700"
                              } ${
                                tempSelectedMonth === index
                                  ? "bg-blue-50 dark:bg-blue-900 text-blue-600 dark:text-blue-300"
                                  : "text-gray-700 dark:text-gray-300"
                              }`}
                            >
                              {month}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Action Buttons */}
                  <div className="flex space-x-2 pt-2">
                    <button
                      onClick={handleApplyDateSelection}
                      className="flex-1 cursor-pointer px-2 py-1 bg-blue-600 text-white text-xs 2xl:text-sm rounded hover:bg-blue-700 transition-colors"
                    >
                      Apply
                    </button>
                    <button
                      onClick={handleCancelDateSelection}
                      className="flex-1 px-2 py-1 cursor-pointer bg-gray-100 border-[#FAFAFA] dark:bg-gray-600 text-gray-700 dark:text-gray-300 text-xs 2xl:text-sm rounded hover:bg-gray-400 dark:hover:bg-gray-500 transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Check-in/Check-out Button */}
          {(canCreate || hasFullAccess) && (
            <button
              onClick={handleAttendanceClick}
              disabled={isLoading || dayCompleted}
              className={`px-2 py-0.5 gap-1 ${
                dayCompleted
                  ? "bg-gray-400 cursor-not-allowed"
                  : isCheckedIn
                    ? "bg-red-500 hover:bg-red-600 "
                    : "bg-[#F7AC25] hover:bg-[#E8993F] "
              }font-medium rounded-[3px] flex items-center text-sm text-white
    disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200`}
            >
              {isLoading ? (
                <>
                  <svg
                    className="animate-spin h-4 w-4 text-white"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    ></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    ></path>
                  </svg>
                  <span>Loading...</span>
                </>
              ) : (
                <>
                  <span>
                    {dayCompleted
                      ? "Day Completed"
                      : isCheckedIn
                        ? "End your day"
                        : "Start your day"}
                  </span>
                  <div
                    className={`bg-white text-[8px] w-2.5 h-2.5 flex items-center justify-center rounded`}
                  >
                    <span
                      className={`${dayCompleted ? "text-gray-400" : isCheckedIn ? "text-red-500" : "text-[#F7AC25]"} text-sm font-bold`}
                    >
                      {dayCompleted ? "✓" : isCheckedIn ? "−" : "+"}
                    </span>
                  </div>
                </>
              )}
            </button>
          )}
          {/* <div className="relative main-menu">
            <button className="px-1.5 py-1 flex bg-[#FAFAFA] items-center justify-center text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 border border-gray-300 dark:border-gray-600 rounded-[3px] hover:bg-gray-100 dark:hover:bg-gray-700">
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                <path d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z" />
              </svg>
            </button>
          </div> */}
        </div>
      </div>

      {/* Table Container */}
      <div ref={tableContainerRef} className="border border-[#f1f1f1]">
        <table className="w-full [&>thead>tr>th]:py-1.5 [&>tbody>tr>td]:py-2 ">
          <thead className="bg-[#Eaeaea]/60 ">
            <tr>
              {/* First column: Customize button */}
              <th className="px-2 text-left text-sm 2xl:text-base font-normal text-[#2D2D2D] ">
                <button onClick={() => setShowColumnModal(true)}>
                  <img
                    src="/images/icon/customize-icon.svg"
                    alt="customize-icon"
                    className="w-3.5 h-3.5 mx-auto"
                  />
                </button>
              </th>

              {/* Dynamic column headers */}
              {selectedColumns.map((colKey) => {
                const col = allColumns.find((c) => c.key === colKey);
                return (
                  <SortableHeader key={colKey} field={colKey}>
                    {col?.label}
                  </SortableHeader>
                );
              })}

              <th className="px-2 w-20 text-left text-sm 2xl:text-base font-normal text-[#2D2D2D] dark:text-gray-300 relative">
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

          <tbody>
            {!canView && !hasFullAccess ? (
              <tr>
                <td
                  colSpan={selectedColumns.length + 2}
                  className="px-4 py-8 text-center text-[#5C5C5C] dark:text-gray-400"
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
                    <p className="text-base font-medium text-[#5C5C5C] dark:text-gray-300">
                      You don't have permission to view attendance data
                    </p>
                    <p className="text-sm text-[#5C5C5C] dark:text-gray-400 mt-1">
                      Contact your administrator for access
                    </p>
                  </div>
                </td>
              </tr>
            ) : isAttendanceloading ? (
              Array.from({ length: 15 }).map((_, index) => (
                <ShimmerRow key={index} />
              ))
            ) : currentRecords.length > 0 ? (
              currentRecords.map((record) => (
                <tr
                  key={record.id}
                  className={`
          border-b border-[#f1f1f1] hover:bg-gray-50 cursor-pointer
          transition-colors duration-150
          ${selectedRowId === record.id ? "bg-gray-50  " : ""}
        `}
                  onClick={() =>
                    handleRowClick(record.employee_id, record.date, record.id)
                  }
                >
                  <td className="pl-2"></td>
                  {selectedColumns.map((colKey) => {
                    const col = allColumns.find((c) => c.key === colKey);
                    return (
                      <td
                        key={colKey}
                        className="px-2 text-sm 2xl:text-base text-[#5C5C5C] font-normal"
                        onClick={
                          colKey === "status"
                            ? (e) => e.stopPropagation()
                            : undefined
                        }
                      >
                        {col?.render
                          ? col.render(record)
                          : (record as any)[colKey]}
                      </td>
                    );
                  })}
                  <td className="px-2 relative">{/* Eye Icon */}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan={selectedColumns.length + 2}
                  className="px-4 py-8 text-center text-[#5c5c5c] dark:text-gray-400"
                >
                  No attendance records found.
                </td>
              </tr>
            )}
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

        {/* Approval/Rejection Modal */}
        {isModalOpen && selectedRecord && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
            <div className="bg-white p-6 rounded-lg w-96 shadow-lg">
              <h2 className="text-lg font-semibold mb-3">
                Update Attendance Status
              </h2>

              <div className="mb-4">
                <p className="text-sm text-gray-600 mb-2">
                  <strong>Employee:</strong> {selectedRecord.employee_name}
                </p>
                <p className="text-sm text-gray-600 mb-2">
                  <strong>Date:</strong> {selectedRecord.date}
                </p>
                <p className="text-sm text-gray-600">
                  <strong>New Status:</strong> {selectedStatus}
                </p>
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Remarks
                  {(selectedStatus === "Leave" ||
                    selectedStatus === "Rejected") && (
                    <span className="text-red-500">*</span>
                  )}
                </label>
                <textarea
                  className="w-full border border-gray-300 rounded p-2 text-sm focus:ring-1 focus:ring-blue-400 focus:outline-none"
                  placeholder="Enter remarks..."
                  rows={4}
                  value={remarks[selectedRecord.id] || ""}
                  onChange={(e) =>
                    handleRemarkChange(selectedRecord.id, e.target.value)
                  }
                />
                {(selectedStatus === "Leave" ||
                  selectedStatus === "Rejected") &&
                  !remarks[selectedRecord.id] && (
                    <p className="text-red-500 text-sm mt-1">
                      Remarks are required for this status
                    </p>
                  )}
              </div>

              <div className="flex justify-end space-x-2">
                <button
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-200 rounded hover:bg-gray-300 transition-colors"
                  onClick={() => {
                    setIsModalOpen(false);
                    setSelectedRecord(null);
                    setSelectedStatus("");
                    // Reset status back to original if modal is cancelled
                    if (selectedRecord) {
                      handleStatusChange(
                        selectedRecord.id,
                        selectedRecord.status
                      );
                    }
                  }}
                >
                  Cancel
                </button>
                <button
                  className={`px-4 py-2 text-sm font-medium text-white rounded transition-colors ${
                    getStatusClasses(
                      selectedStatuses[selectedRecord.id] ||
                        selectedRecord.status
                    ).includes("green")
                      ? "bg-green-600 hover:bg-green-700"
                      : getStatusClasses(
                            selectedStatuses[selectedRecord.id] ||
                              selectedRecord.status
                          ).includes("red")
                        ? "bg-red-600 hover:bg-red-700"
                        : "bg-blue-600 hover:bg-blue-700"
                  } disabled:opacity-50 disabled:cursor-not-allowed`}
                  onClick={handleModalSubmit}
                  disabled={
                    (selectedStatus === "Leave" ||
                      selectedStatus === "Rejected") &&
                    !remarks[selectedRecord.id]
                  }
                >
                  Update Status
                </button>
              </div>
            </div>
          </div>
        )}

        {!isAttendanceloading && canView && currentRecords.length > 0 && (
          <Pagination
            currentPage={currentPage}
            totalCount={totalCount}
            pageSize={pageSize}
            totalPages={totalPages}
            isLoading={isAttendanceloading}
            pageSizeOptions={[10, 20, 50, 100]}
            onPageChange={handlePageChange}
            onPageSizeChange={handlePageSizeChange}
          />
        )}
      </div>
    </div>
  );
};

export default AttendanceStatus;
