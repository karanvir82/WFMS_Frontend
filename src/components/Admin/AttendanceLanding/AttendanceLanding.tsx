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

import { useAttendanceContext } from "../context/AttendanceContext";
import StatusCard from "./view";
import {
  admin,
  ApprovedByHR,
  approvedByAdmin,
  approvedByDh,
  approvedByOps,
  approvedByPm,
  dh,
  hr,
  ops,
  pm,
  Submitted,
} from "@/utils/constants";
import { getAttendanceDetails } from "@/lib/api/attendance/attendanceApi";
import type { AttendanceDetail } from "@/types/attendance";
import ExportAttendanceModal from "@/components/Attendance/ExportAttendanceModal";
import Filter from "@/components/common/Filter";

interface AttendanceRecord {
  id: number;
  date: string;
  employee_name: string;
  employee_id: number;
  clock_in: string;
  clock_out: string | null;
  working_hours: string;
  status: number;
  can_hr_mark_attendance: boolean;
  action?: string;
  approval_status: number;
  employee_remarks?: string | null;
  logs?: {
    PM?: {
      is_approved: boolean;
      status: number;
      remarks: string | null;
    };
    OPS?: {
      is_approved: boolean;
      status: number;
      remarks: string | null;
    };
    HR?: {
      is_approved: boolean;
      status: number;
      remarks: string | null;
    };
    ADMIN?: {
      is_approved: boolean;
      status: number;
      remarks: string | null;
    };
  };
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
  | "status"
  | "action";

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
  const [showStatusCard, setShowStatusCard] = useState(false);
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);

  const [filters, setFilters] = useState<{
    date_filter?: string;
    from_date?: string;
    to_date?: string;
    keyword?: string;
  }>({});

  const [statusCardPosition, setStatusCardPosition] = useState({ x: 0, y: 0 });
  const [openActionDropdownId, setOpenActionDropdownId] = useState<
    number | null
  >(null);
  // Add this near your other state declarations
  const [isEditMode, setIsEditMode] = useState(false);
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

  // Use the attendance page state hook - replaces all individual useState calls
  const {
    currentPage,
    pageSize,
    selectedYear,
    selectedMonth,
    selectedColumns,
    sortField,
    sortDirection,
    searchQuery,
    selectedStatuses,
    remarks,
    setCurrentPage,
    setPageSize,
    setSelectedYear,
    setSelectedMonth,
    setSelectedColumns,
    setSortField,
    setSortDirection,
    setSearchQuery,
    setSelectedStatuses,
    setRemarks,
    selectedRowId,
    setSelectedRowId,
  } = useAttendanceContext();

  // Local UI state only
  const [isLoading, setIsLoading] = useState(false);
  const [hasCompletedDay, setHasCompletedDay] = useState(false);
  const [approvalStatuses, setApprovalStatuses] = useState<ApprovalStatus[]>(
    []
  );
  const [isAnimationReady, setIsAnimationReady] = useState(false);

  const [isEntriesDropdownOpen, setIsEntriesDropdownOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  const [isAttendanceDropdownOpen, setIsAttendanceDropdownOpen] =
    useState(false);
  const [selectedAttendance, setSelectedAttendance] =
    useState("Attendance Record");
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const [selectedStatus, setSelectedStatus] = useState<string>("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalType, setModalType] = useState("success");
  const [showColumnModal, setShowColumnModal] = useState(false);
  const [tempColumns, setTempColumns] = useState<SortField[]>([]);

  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const [isYearDropdownOpen, setIsYearDropdownOpen] = useState(false);
  const [isMonthDropdownOpen, setIsMonthDropdownOpen] = useState(false);
  const [tempSelectedYear, setTempSelectedYear] = useState(selectedYear);
  const [tempSelectedMonth, setTempSelectedMonth] = useState(selectedMonth);
  // Add this state near your other state declarations
  const [openStatusCardId, setOpenStatusCardId] = useState<number | null>(null);
  const tableContainerRef = useRef<HTMLDivElement>(null);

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

  // Current date for restrictions
  const currentYear = new Date().getFullYear();
  const currentMonth = new Date().getMonth();
  const role = userInfo.role || "";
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
  const handleFilterChange = useCallback((newFilters: {
    date_filter?: string;
    from_date?: string;
    to_date?: string;
    keyword?: string;
  }) => {
    // If clear, reset all filters
    if (
      Object.keys(newFilters).length === 0 ||
      (Object.values(newFilters).every((v) => !v))
    ) {
      setFilters({});
      setCurrentPage(1);
      setSelectedYear(new Date().getFullYear());
      setSelectedMonth(new Date().getMonth());
      return;
    }

    setFilters((prev) => ({
      ...prev,
      ...newFilters,
    }));
    setCurrentPage(1);
  }, [setCurrentPage]);

  // Handle Apply button click
  const handleApplyDateSelection = () => {
    setSelectedYear(tempSelectedYear);
    setSelectedMonth(tempSelectedMonth);
    setIsCalendarOpen(false);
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
      0: "text-[gray-600] border border-gray-300",
      1: "text-[#48952A] border border-[#48952A]",
      2: "text-[#FF4646] border border-[#FF4646]",
      3: "text-[#E9AC12] border border-[#E9AC12]",
      4: "text-[#E9AC12] border border-[#E9AC12]",
      5: "text-[#E9AC12] border border-[#E9AC12]",
      6: "text-[#FF4646] border border-[#FF4646]",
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
  const handleConfirmExport = async ({
    from_date,
    to_date,
    file_type,
  }: {
    from_date: string;
    to_date: string;
    file_type: "csv" | "xls";
  }) => {
    try {
      const res = await getAttendanceDetails(selectedYear, selectedMonth + 1, {
        from_date,
        to_date,
        fetchAll: true,
        is_export: true,
      });

      const records = res?.data?.records || [];
      if (!records.length) {
        toast.error("No data found");
        return;
      }

      // Define the export fields and extractors (with N/A for empty values)
      const exportFields = [
        { key: "date", label: "Date", get: (r: any) => r.created_at ? r.created_at.split("T")[0] : "N/A" },
        { key: "employee_name", label: "Employee Name", get: (r: any) => r.employee?.name || "N/A" },
        { key: "employee_code", label: "Employee Code", get: (r: any) => r.employee?.code || "N/A" },
        { key: "checkin_time", label: "Checkin Time", get: (r: any) => r.checkin?.time ? r.checkin.time.replace("T", " ") : "N/A" },
        { key: "checkin_latitude", label: "Checkin Latitude", get: (r: any) => (r.checkin?.latitude !== undefined && r.checkin?.latitude !== null && r.checkin?.latitude !== "" ? r.checkin.latitude : "N/A") },
        { key: "checkin_logitude", label: "Checkin Logitude", get: (r: any) => (r.checkin?.logitude !== undefined && r.checkin?.logitude !== null && r.checkin?.logitude !== "" ? r.checkin.logitude : "N/A") },
        { key: "checkout_time", label: "Checkout Time", get: (r: any) => r.checkout?.time ? r.checkout.time.replace("T", " ") : "N/A" },
        { key: "checkout_latitude", label: "Checkout Latitude", get: (r: any) => (r.checkout?.latitude !== undefined && r.checkout?.latitude !== null && r.checkout?.latitude !== "" ? r.checkout.latitude : "N/A") },
        { key: "checkout_logitude", label: "Checkout Logitude", get: (r: any) => (r.checkout?.logitude !== undefined && r.checkout?.logitude !== null && r.checkout?.logitude !== "" ? r.checkout.logitude : "N/A") },
        { key: "work_hours", label: "Work Hours", get: (r: any) => (r.work_hours !== undefined && r.work_hours !== null && r.work_hours !== "" ? r.work_hours : "N/A") },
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
        a.download = "attendance.csv";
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

        const blob = new Blob([table], {
          type: "application/vnd.ms-excel",
        });

        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = "attendance.xls";
        a.click();
      }

      toast.success("Exported successfully");
      setIsExportModalOpen(false);
    } catch {
      toast.error("Export failed");
    }
  };

  // console.log(selectedRowId);
  // Update the isStatusDisabled function
  const isStatusDisabled = (
    currentStatusCode: number,
    optionStatusCode: number,
    record: AttendanceRecord
  ): boolean => {
    // All status options should be enabled when dropdown is enabled
    // No business logic restrictions for now
    return false;
  };

  // Get all available status options
  const getStatusOptions = () => {
    if (approvalStatuses.length === 0) {
      return [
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

  // Restore highlighted row from sessionStorage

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

    date_filter: filters.date_filter,
    from_date: filters.from_date,
    to_date: filters.to_date,
    keyword: filters.keyword,
  });


  // Extract records and pagination info
  const { records: attendanceRecords, totalCount, totalPages } = attendanceData;

  const handleView = (record: AttendanceRecord, e: React.MouseEvent) => {
    e.stopPropagation();

    // If clicking view on the same record and status card is already open, close everything
    if (openActionDropdownId === record.id && showStatusCard) {
      setOpenActionDropdownId(null);
      setShowStatusCard(false);
    } else {
      // Otherwise, open the status card and close any other dropdown
      setOpenActionDropdownId(record.id);
      setShowStatusCard(true);
    }
  };

  // Update the click outside handler:
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;

      if (isCalendarOpen && !target.closest(".relative")) {
        setIsCalendarOpen(false);
      }

      // Close action dropdown and status card when clicking outside
      if (openActionDropdownId !== null && !target.closest(".action-menu")) {
        setOpenActionDropdownId(null);
        setShowStatusCard(false);
      }

      if (selectedRowId !== null && !target.closest("tbody tr")) {
        setSelectedRowId(null);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [
    isCalendarOpen,
    selectedRowId,
    setSelectedRowId,
    openActionDropdownId,
    showStatusCard,
  ]);
  const handleEdit = (record: AttendanceRecord, e: React.MouseEvent) => {
    e.stopPropagation();
    setOpenActionDropdownId(null);
    setSelectedRecord(record);
    setSelectedStatus(getStatusDisplay(record.approval_status));
    setIsEditMode(true); // Set edit mode to true
    setIsModalOpen(true);
  };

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

  // const handleApproveAttendance = (attendanceId: number) => {
  //   if (sessionStatus !== "authenticated") {
  //     toast.error("Please wait or log in.");
  //     return;
  //   }

  //   if (!canApprove && !hasFullAccess) {
  //     toast.error("You don't have permission to approve attendance");
  //     return;
  //   }

  //   const selectedStatus = selectedStatuses[attendanceId];
  //   const remark = remarks[attendanceId] || "";

  //   const isRejectedStatus = selectedStatus === 3;

  //   if (isRejectedStatus && !remark.trim()) {
  //     toast.error("Remarks are required when marking as Leave.");
  //     return;
  //   }

  //   approveAttendanceMutation({
  //     attendanceId,
  //     status: selectedStatus,
  //     remarks: remark,
  //   });
  // };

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

    // Update context state (no sessionStorage needed)
    setSelectedRowId(recordId);

    // Navigate to detail page
    router.push(`/admin/attendance/${employeeId}?date=${date}`);
  };

  // NEW - CORRECT:
  const handleStatusChange = (attendanceId: number, statusCode: number) => {
    if (!canApprove && !hasFullAccess) {
      toast.error("You don't have permission to update attendance status");
      return;
    }
    // Use the current state and update it
    const updatedStatuses = { ...selectedStatuses, [attendanceId]: statusCode };
    setSelectedStatuses(updatedStatuses);
  };

  const handleRemarkChange = (attendanceId: number, remark: string) => {
    const updatedRemarks = { ...remarks, [attendanceId]: remark };
    setRemarks(updatedRemarks);
  };
  // NEW - Already correct, but ensure it's using the setter correctly
  useEffect(() => {
    if (attendanceRecords && attendanceRecords.length > 0) {
      const initialStatuses: Record<number, number> = {};
      attendanceRecords.forEach((record) => {
        initialStatuses[record.id] = record.approval_status;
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
  };

  // Add this function near your other handler functions
  // Update the toggleActionDropdown function
  const toggleActionDropdown = (recordId: number, e?: React.MouseEvent) => {
    if (e) e.stopPropagation(); // Prevent row click when clicking action button

    // If clicking the same record's action button and status card is open, close it
    if (openActionDropdownId === recordId && showStatusCard) {
      setOpenActionDropdownId(null);
      setShowStatusCard(false);
    } else {
      // Otherwise, toggle the dropdown
      setOpenActionDropdownId((prevId) =>
        prevId === recordId ? null : recordId
      );
      // Make sure status card is closed when toggling dropdown
      setShowStatusCard(false);
    }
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
  const DISABLED_STATUS_CLASSES =
    "text-gray-400 border border-gray-400 bg-gray-50";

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
  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const handleImport = () => {
    router.push("/admin/site/SiteUploadWizard");
    setIsMenuOpen(false);
  };

  const handleExportClick = () => {
    setIsMenuOpen(false);
    setIsExportModalOpen(true);
  };
  // Add this custom select component near your other components
  interface CustomStatusSelectProps {
    record: AttendanceRecord;
    currentStatus: number;
    dropdownEnabled: boolean;
    onStatusSelect: (statusCode: number, statusName: string) => void;
  }

  // Update the CustomStatusSelect component
  // Update the CustomStatusSelect component

  const CustomStatusSelect: React.FC<CustomStatusSelectProps> = ({
    record,
    currentStatus,
    dropdownEnabled,
    onStatusSelect,
  }) => {
    const [isOpen, setIsOpen] = useState(false);

    const handleSelect = (statusCode: number, statusName: string) => {
      onStatusSelect(statusCode, statusName);
      setIsOpen(false);
    };

    return (
      <div
        className="relative inline-block"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={() => dropdownEnabled && setIsOpen(!isOpen)}
          disabled={!dropdownEnabled}
          className={`pl-2 pr-5 text-xs 2xl:text-sm font-medium rounded-full
    focus:outline-none transition-colors
    ${
      dropdownEnabled
        ? getStatusClasses(currentStatus)
        : "text-gray-400 border border-gray-400"
    }
    ${
      dropdownEnabled
        ? "bg-white hover:bg-gray-50 cursor-pointer"
        : "bg-gray-50 cursor-not-allowed"
    }
  `}
        >
          {getStatusDisplay(currentStatus)}
          {/* Always show the SVG arrow, but adjust opacity and color for disabled state */}
          <div className="absolute pl-1 right-1 top-1/2 -translate-y-1/2 pointer-events-none">
            <svg
              className={`w-2 h-2 mt-0.5 ${!dropdownEnabled ? "text-gray-400" : getStatusClasses(currentStatus).replace("border", "").split(" ")[0]} border-none mr-1`}
              viewBox="0 0 10 6"
              fill="currentColor"
            >
              <polygon points="0,0 10,0 5,6" />
            </svg>
          </div>
        </button>

        {isOpen && dropdownEnabled && (
          <div className="absolute left-0 mt-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-md shadow-lg z-50 min-w-[120px]">
            {getStatusOptions().map((status) => (
              <button
                key={status.code}
                onClick={() =>
                  handleSelect(status.code, getStatusDisplay(status.code))
                }
                disabled={isStatusDisabled(currentStatus, status.code, record)}
                className={`w-full text-left px-3  text-xs 2xl:text-sm cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700 first:rounded-t-md last:rounded-b-md ${getStatusClasses(status.code)} ${isStatusDisabled(currentStatus, status.code, record) ? "opacity-50 cursor-not-allowed" : ""} border-none`}
              >
                {getStatusDisplay(status.code)}
              </button>
            ))}
          </div>
        )}
      </div>
    );
  };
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
      {
        key: "action" as SortField,
        label: "Status",
        render: (record: AttendanceRecord) =>
          highlightMatch(record.action || "-"),
      },
      {
        key: "status" as SortField,
        label: "Approval",
        render: (record: AttendanceRecord) => {
          const currentStatus =
            selectedStatuses[record.id] !== undefined
              ? selectedStatuses[record.id]
              : (record as any).approval_status;

          // Role-based dropdown enable/disable logic
          const actionValue = record.action || "";
          let dropdownEnabled = false;
          if (role === pm) {
            if (actionValue === Submitted) dropdownEnabled = true;
          } else if (role === ops) {
            // FIX: Allow OPS to select even when PM has marked present
            if (actionValue === approvedByPm) dropdownEnabled = true;
          } else if (role === hr) {
            if (actionValue === approvedByOps) dropdownEnabled = true;
          } else if (role === admin) {
            if (
              actionValue === approvedByOps ||
              actionValue === approvedByPm ||
              actionValue === ApprovedByHR ||
              actionValue === Submitted
            )
              dropdownEnabled = true;
          }

          const handleCustomStatusSelect = (
            statusCode: number,
            statusName: string
          ) => {
            // Always update status
            handleStatusChange(record.id, statusCode);

            // Always open modal
            setSelectedRecord(record);
            setSelectedStatus(statusName);
            setIsEditMode(false);
            setIsModalOpen(true);
          };

          return (
            <CustomStatusSelect
              record={record}
              currentStatus={currentStatus}
              dropdownEnabled={dropdownEnabled}
              onStatusSelect={handleCustomStatusSelect}
            />
          );
        },
      },
    ],
    [searchQuery, selectedStatuses, canApprove, hasFullAccess]
  );
  console.log(role);
  // console.log(showEdit);
  // Helper function to get status code from status name
  // Helper function to get status code from status name
  const getStatusCodeFromName = (statusName: string): number => {
    if (!statusName) return 0;

    if (approvalStatuses.length > 0) {
      const status = approvalStatuses.find(
        (s) => getStatusDisplay(s.code) === statusName
      );
      return status?.code || 0;
    }

    const fallbackMap: { [key: string]: number } = {
      Present: 1,
      Absent: 2,
      Leave: 3,
      Idle: 4,
      Holiday: 5,
      "Week Off": 6,
    };

    return fallbackMap[statusName] || 0;
  };
  const handleModalSubmit = async () => {
    if (!selectedRecord || !selectedStatus) return;
    try {
      let statusCode: number;

      if (approvalStatuses.length > 0) {
        const status = approvalStatuses.find(
          (s) => getStatusDisplay(s.code) === selectedStatus
        );
        statusCode = status?.code || selectedRecord.approval_status;
      } else {
        const fallbackMap: { [key: string]: number } = {
          Present: 1,
          Absent: 2,
          Leave: 3,
          Idle: 4,
          Holiday: 5,
          "Week Off": 6,
        };
        statusCode =
          fallbackMap[selectedStatus] || selectedRecord.approval_status;
      }

      console.log(
        "Submitting with status:",
        selectedStatus,
        "Code:",
        statusCode
      );

      // Update local state for UI feedback
      handleStatusChange(selectedRecord.id, statusCode);

      // Call API directly with the correct status code
      if (sessionStatus !== "authenticated") {
        toast.error("Please wait or log in.");
        return;
      }

      if (!canApprove && !hasFullAccess) {
        toast.error("You don't have permission to approve attendance");
        return;
      }

      const remark = remarks[selectedRecord.id] || "";

      // Call mutation directly
      approveAttendanceMutation({
        attendanceId: selectedRecord.id,
        status: statusCode, // Use the status code we calculated
        remarks: remark,
      });

      setIsModalOpen(false);
      setSelectedRecord(null);
      setSelectedStatus("");
      setIsEditMode(false);
      const updatedRemarks = { ...remarks };
      delete updatedRemarks[selectedRecord.id];
      setRemarks(updatedRemarks);
    } catch (err) {
      console.error("Error updating attendance:", err);
    }
  };
  useEffect(() => {
    if (showColumnModal) {
      setTempColumns([...selectedColumns] as SortField[]);
    }
  }, [showColumnModal, selectedColumns]);

  return (

    <div className="container bg-white dark:bg-gray-900 pb-1.5">
      <ExportAttendanceModal
        open={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
        onExport={handleConfirmExport}
      />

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
              <svg
                className={`w-5 h-5 text-black transform transition-transform ${isAttendanceDropdownOpen ? "rotate-180" : ""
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
            {isAttendanceDropdownOpen && (
              <div className="absolute left-0 w-48 bg-white dark:bg-gray-800 rounded-md shadow-lg border border-[#e3e3e3] dark:border-[#e5e5e5] z-50">
                <div className="py-1">
                  <button
                    onClick={() => {
                      router.push("/admin/attendance/summarize");
                    }}
                    className={`w-full text-left px-4 py-1 text-base text-black hover:bg-gray-100 dark:hover:bg-gray-700 `}
                  >
                    Summarize Record
                  </button>
                </div>
              </div>
            )}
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
                              className={`block w-full text-left px-2 py-1 text-xs 2xl:text-sm cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700 ${tempSelectedYear === year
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
                              className={`block w-full text-left px-2 py-1 text-xs 2xl:text-sm cursor-pointer ${isFutureMonth
                                ? "text-gray-400 cursor-not-allowed"
                                : "hover:bg-gray-100 dark:hover:bg-gray-700"
                                } ${tempSelectedMonth === index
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
              className={`px-2 py-0.5 gap-1 ${dayCompleted
                ? "bg-gray-400 cursor-not-allowed"
                : isCheckedIn
                  ? "bg-red-500 hover:bg-red-600  border-red-500"
                  : "bg-[#F7AC25] hover:bg-[#E8993F]  border-[#F7AC25]"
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
                    onClick={handleImport}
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
                    onClick={handleExportClick}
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
      <div className="mt-2 mb-4" >
        <Filter
          onFilterChange={handleFilterChange}
          showKeyword={false}
          showAddFilter={false}
        />
      </div>

      {/* Table Container */}
      <div ref={tableContainerRef} className="border border-[#f1f1f1]">
        <table className="w-full [&>thead>tr>th]:py-2 [&>tbody>tr>td]:py-1.5 ">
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
                  <SortableHeader key={colKey} field={colKey as SortField}>
                    {col?.label}
                  </SortableHeader>
                );
              })}
              <th className="px-2 text-left text-sm 2xl:text-base font-normal text-[#2D2D2D] ">
                Action
              </th>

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
          ${selectedRowId === record.id ? "bg-blue-50 dark:bg-blue-900" : ""} // <-- Use context selectedRowId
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
                        className={`px-2 text-sm 2xl:text-base ${selectedRowId === record.id ? "text-[#1763D0] " : "text-[#5C5C5C]"} font-normal`}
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
                  <td
                    className="px-2 text-sm 2xl:text-base text-[#5C5C5C] font-normal relative"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {/* Role-based action menu logic */}
                    <div className="relative inline-block action-menu">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleActionDropdown(record.id);
                        }}
                        className="px-1.5 py-1 bg-[#FAFAFA] flex items-center justify-center text-gray-500 
               hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 
               border border-gray-300 dark:border-gray-600 rounded-[3px] 
               hover:bg-gray-100 dark:hover:bg-gray-700"
                      >
                        <svg
                          className="w-3 h-3"
                          fill="currentColor"
                          viewBox="0 0 20 20"
                        >
                          <path d="M6 10a2 2 0 11-4 0 2 2 0 014 0zM12 10a2 2 0 11-4 0 2 2 0 014 0zM18 10a2 2 0 11-4 0 2 2 0 014 0z" />
                        </svg>
                      </button>

                      {/* Action Dropdown Menu */}
                      {openActionDropdownId === record.id &&
                        !showStatusCard && (
                          <div
                            className={`absolute top-full mt-1 w-32 py-1 bg-white rounded-md shadow-lg border text-[#5C5C5C] z-50 ${showStatusCard ? "left-1/2 transform -translate-x-1/2" : ""}`}
                          >
                            <div className="flex flex-col">
                              {/* Always show View */}
                              <button
                                onClick={(e) => handleView(record, e)}
                                className="w-full text-left px-4 py-1 text-xs 2xl:text-sm text-[#5C5C5C] hover:bg-gray-100"
                              >
                                View
                              </button>
                              {/* Role-based Edit logic */}
                              {(() => {
                                const actionValue = record.action || "";
                                console.log(
                                  "Role:",
                                  role,
                                  "Action:",
                                  actionValue
                                ); // Debug log

                                let showEdit = false;

                                // For PM role - always false (no Edit button)
                                if (role === pm) {
                                  showEdit = false;
                                }
                                // For DH role
                                else if (role === ops) {
                                  // DH can see Edit when action is "Approved by PM" or "Approved by DH"
                                  if (
                                    actionValue === approvedByPm ||
                                    actionValue === approvedByOps
                                  ) {
                                    showEdit = true;
                                  }
                                }
                                // For HR and Admin roles
                                else if (role === admin) {
                                  // HR and Admin can see Edit when action is "Approved by DH" or "Approved"
                                  if (
                                    actionValue === approvedByOps ||
                                    actionValue === ApprovedByHR ||
                                    actionValue === approvedByAdmin ||
                                    actionValue === Submitted ||
                                    actionValue === approvedByPm
                                  ) {
                                    showEdit = true;
                                  }
                                } else if (role === hr) {
                                  // HR and Admin can see Edit when action is "Approved by DH" or "Approved"
                                  if (
                                    actionValue === approvedByOps ||
                                    actionValue === ApprovedByHR
                                  ) {
                                    showEdit = true;
                                  }
                                }

                                console.log("Show Edit:", showEdit); // Debug log
                                return (
                                  showEdit && (
                                    <button
                                      onClick={(e) => handleEdit(record, e)}
                                      className="w-full text-left px-4 py-1 text-xs 2xl:text-sm text-[#5C5C5C] hover:bg-gray-100"
                                    >
                                      Edit
                                    </button>
                                  )
                                );
                              })()}
                            </div>
                          </div>
                        )}

                      {/* Status Card positioned absolutely relative to the action button */}
                      {showStatusCard && openActionDropdownId === record.id && (
                        <div className="absolute left-1/2 transform -translate-x-1/2 top-full mt-1 z-50">
                          <StatusCard
                            data={{
                              employee_remarks: record.employee_remarks,
                              logs: record?.logs,
                              action: record.action,
                              employee_name: record.employee_name,
                              date: record.date,
                            }}
                            onClose={() => {
                              setShowStatusCard(false);
                              setOpenActionDropdownId(null);
                            }}
                          />
                        </div>
                      )}
                    </div>
                  </td>
                  <td></td>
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
                    setSelectedColumns(tempColumns as SortField[]);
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
            <div className="bg-white  rounded-lg w-96 ">
              <h2 className="text-lg  px-3 py-2 font-medium text-white mb-3 border-b border-stroke bg-gradient-to-r from-[#196ADF] to-[#0E3A79] dark:border-stroke-dark dark:bg-gray-dark">
                Update Attendance Status
              </h2>

              <div className="mb-4 px-3">
                <div className="flex gap-3">
                  <div className="text-sm text-black font-medium mb-2">
                    Employee:
                  </div>
                  <div className="text-sm text-[#636363] font-normal">
                    {selectedRecord.employee_name}
                  </div>
                </div>
                <div className="flex gap-[45px]">
                  <div className="text-sm text-[#1763D0] font-normal mb-2">
                    Date:
                  </div>
                  <div className="text-sm text-[#636363] font-normal">
                    {selectedRecord.date}
                  </div>
                </div>
                <div className="border-b h-[1px] border-[#EBEBEB]"></div>

                {/* Modal Status Section */}
                {/* Modal Status Section */}
                <div className="flex gap-10 mt-5">
                  <div className="text-sm text-black font-normal mb-2">
                    New Status:
                  </div>
                  <div className="text-sm text-[#636363] font-normal">
                    {isEditMode ? (
                      <div className="relative inline-block">
                        <select
                          value={getStatusCodeFromName(selectedStatus)}
                          onChange={(e) => {
                            const statusCode = parseInt(e.target.value);
                            const statusName = getStatusDisplay(statusCode);
                            setSelectedStatus(statusName);
                          }}
                          className={`pl-2 pr-6 text-sm font-medium rounded-full cursor-pointer 
          focus:outline-none transition-colors appearance-none 
          ${getStatusClasses(getStatusCodeFromName(selectedStatus))} 
          bg-white hover:bg-gray-50`}
                        >
                          {getStatusOptions().map((status) => (
                            <option
                              key={status.code}
                              value={status.code}
                              className="text-gray-600"
                            >
                              {getStatusDisplay(status.code)}
                            </option>
                          ))}
                        </select>
                        <div className="absolute pl-1 right-3 top-1/2 -translate-y-1/2 pointer-events-none">
                          <svg
                            className={`w-2.5 h-2.5 ${getStatusClasses(getStatusCodeFromName(selectedStatus))} border-none`}
                            viewBox="0 0 10 6"
                            fill="currentColor"
                          >
                            <polygon points="0,0 10,0 5,6" />
                          </svg>
                        </div>
                      </div>
                    ) : (
                      <span
                        className={`px-2 text-sm font-medium rounded-full inline-block ${getStatusClasses(getStatusCodeFromName(selectedStatus))}`}
                      >
                        {selectedStatus}
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex gap-[58px] mt-3">
                  <div className="text-sm text-black font-normal mb-2">
                    Remarks
                  </div>
                  <div className="w-full ">
                    <textarea
                      className="w-full border font-normal border-[#e3e3e3] rounded p-2 text-sm placeholder:text-[#b1b1b1] focus:ring-1 focus:ring-blue-400 focus:outline-none"
                      placeholder="Enter remarks..."
                      rows={2}
                      value={remarks[selectedRecord.id] || ""}
                      onChange={(e) =>
                        handleRemarkChange(selectedRecord.id, e.target.value)
                      }
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end space-x-2 px-3 py-2 mt-[60px] bg-[#F3F3F3]">
                <button
                  className="px-4 py-1 text-sm font-medium text-white bg-[#1763D0] border border-transparent rounded-md hover:bg-[#1763D0] focus:outline-none focus:ring-offset-2 focus:ring-[#1763D0] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  onClick={handleModalSubmit}
                >
                  SUBMIT
                </button>
                <button
                  className="px-4 py-1 text-sm font-medium text-black dark:text-gray-300 bg-white dark:bg-[#e5e5e5] border border-[#e3e3e3] dark:border-gray-600 rounded-md hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none focus:ring-offset-2 focus:ring-black transition-colors"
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
                    setIsEditMode(false);
                  }}
                >
                  CANCEL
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
