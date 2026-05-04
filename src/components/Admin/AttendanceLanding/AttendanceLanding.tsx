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
  AppliedForLeave,
} from "@/utils/constants";
import {
  SortSvg,
  DropdownHeaderIcon,
  MenuButtonIcon,
  ImportIcon,
  ExportIcon,
  SearchIcon,
  PermissionIcon,
  ViewIcon,
  EditIcon,
  TraingleDropdownIcon,
  DateIcon,
} from "../svg/svg";
import { getAttendanceDetails } from "@/lib/api/attendance/attendanceApi";

import ExportAttendanceModal from "@/components/Attendance/ExportAttendanceModal";
import Filter from "@/components/common/Filter";
import { Loader2, MoreHorizontal } from "lucide-react";
import { CustomizeColumnsModal } from "@/components/common/CustomizeColumn";
import { ACTIVITY_STATUS_MAP } from "@/constants/activityStatusMap";

interface AttendanceRecord {
  id: number;
  date: string;
  employee_name: string;
  employee_id: number;
  clock_in: string;
  clock_out: string | null;
  working_hours: string;
  status: { code: number; label: string };
  can_hr_mark_attendance: boolean;
  action?: string;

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
  // Status code to readable name mapping (from API)
  const statusCodeNameMap: { [key: number]: string } = {
    0: "Submitted",
    1: "Present",
    2: "Absent",
    3: "Leave",
    4: "Idle",
    5: "Holiday",
    6: "Week Off",
    7: "Absent_NA",
    8: "Incomplete",
  };
  const { token, userInfo, status: sessionStatus } = useAuthSession();
  const { hasPermission } = usePermissions();
  const [isProcessingAttendance, setIsProcessingAttendance] = useState(false);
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
    [],
  );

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
  const columnConfigs = [
    { key: "date" as SortField, label: "Date" },
    { key: "employee_name" as SortField, label: "Employee Name" },
    { key: "clock_in" as SortField, label: "Clock In" },
    { key: "clock_out" as SortField, label: "Clock Out" },
    { key: "working_hours" as SortField, label: "Working Hours" },
    { key: "action" as SortField, label: "Status" },
    { key: "status" as SortField, label: "Approval" },
  ];

  // Current date for restrictions
  const currentYear = new Date().getFullYear();
  const currentMonth = new Date().getMonth();
  // Normalize the role coming from the API so that role-based checks
  // (`role === admin`, `role === pm`, etc.) are not broken by casing
  // mismatches between the backend value and the constants in
  // `@/utils/constants` (e.g. backend returns "admin" while the
  // constant is "Admin"). Map the lowercased value back to the
  // canonical constant so existing equality checks keep working.
  const rawRole = (userInfo.role || "").toString();
  const role = (() => {
    switch (rawRole.toLowerCase()) {
      case admin.toLowerCase():
        return admin;
      case pm.toLowerCase():
        return pm;
      case ops.toLowerCase():
        return ops;
      case hr.toLowerCase():
        return hr;
      default:
        return rawRole;
    }
  })();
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
  const handleFilterChange = useCallback(
    (newFilters: {
      date_filter?: string;
      from_date?: string;
      to_date?: string;
      keyword?: string;
    }) => {
      // If clear, reset all filters
      if (
        Object.keys(newFilters).length === 0 ||
        Object.values(newFilters).every((v) => !v)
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
    },
    [setCurrentPage],
  );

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

  const getStatusDisplay = (statusCode: number): string => {
    const statusMap: { [key: number]: string } = {
      0: "Submitted", // Code 0 is Submitted
      1: "Present",
      2: "Absent",
      3: "Leave",
      4: "Idle",
      5: "Holiday",
      6: "Week Off",
      7: "Absent_NA",
      8: "Incomplete",
    };
    return statusMap[statusCode] || "Submitted";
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
      7: "text-[#FF4646] border border-[#FF4646]",
      8: "text-[#E9AC12] border border-[#E9AC12]",
    };
    return classMap[statusCode] || "text-gray-600 border border-gray-300";
  };

  // Update the shouldShowDropdown function
  const shouldShowDropdown = (
    statusCode: number,
    record: AttendanceRecord,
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

      // Define export fields and flatten rows for export (multi-row if needed)
      const exportFields = [
        {
          key: "date",
          label: "Date",
          get: (r: any) => {
            if (r.created_at) {
              const date = new Date(r.created_at);
              return `${date.getDate().toString().padStart(2, "0")}/${(date.getMonth() + 1).toString().padStart(2, "0")}/${date.getFullYear()}`;
            }
            return "N/A";
          },
        },
        {
          key: "employee_name",
          label: "Employee Name",
          get: (r: any) => r.employee?.name || "N/A",
        },
        {
          key: "employee_code",
          label: "Employee Code",
          get: (r: any) => r.employee?.code || "N/A",
        },
        {
          key: "checkin_time",
          label: "Checkin Time",
          get: (r: any) => {
            if (r.checkin?.time) {
              return formatTime(r.checkin.time);
            }
            return "N/A";
          },
        },
        {
          key: "checkin_latitude",
          label: "Checkin Latitude",
          get: (r: any) => r.checkin?.latitude ?? "N/A",
        },
        {
          key: "checkin_logitude",
          label: "Checkin Longitude",
          get: (r: any) => r.checkin?.logitude ?? "N/A",
        },
        {
          key: "checkout_time",
          label: "Checkout Time",
          get: (r: any) => {
            if (r.checkout?.time) {
              return formatTime(r.checkout.time);
            }
            return "N/A";
          },
        },
        {
          key: "checkout_latitude",
          label: "Checkout Latitude",
          get: (r: any) => r.checkout?.latitude ?? "N/A",
        },
        {
          key: "checkout_logitude",
          label: "Checkout Longitude",
          get: (r: any) => r.checkout?.logitude ?? "N/A",
        },
        {
          key: "work_hours",
          label: "Work Hours",
          get: (r: any) => r.work_hours ?? "N/A",
        },
        {
          key: "status",
          label: "Status",
          get: (r: any) => {
            // Use code if available, else fallback to string
            if (typeof r.status === "object" && r.status?.code !== undefined) {
              return statusCodeNameMap[r.status.code] || r.status.code;
            }
            if (typeof r.status === "number") {
              return statusCodeNameMap[r.status] || r.status;
            }
            if (typeof r.status === "string") {
              // Try to map string code (e.g., "WO", "H")
              const codeFromName = Object.entries(statusCodeNameMap).find(
                ([, v]) => v === r.status,
              );
              if (codeFromName) return codeFromName[1];
              // Special handling for "WO" and "H"
              if (r.status === "WO") return "Week Off";
              if (r.status === "H") return "Holiday";
              return r.status;
            }
            return "N/A";
          },
        },
        { key: "action", label: "Action", get: (r: any) => r.action ?? "N/A" },
        {
          key: "employee_remarks",
          label: "Employee Remarks",
          get: (r: any) => r.employee_remarks ?? "",
        },
        { key: "site", label: "Site", get: (r: any) => r.site?.name ?? "" },
        {
          key: "project",
          label: "Project",
          get: (r: any) => r.project?.name ?? "",
        },
        {
          key: "activity",
          label: "Activity",
          get: (r: any) => r.activity?.type_name ?? "",
        },
        {
    key: "activity_status",
    label: "Activity Status",
    get: (r: any) => {
      // Convert to string to ensure it matches the map keys (handles number or string inputs)
      const statusValue = String(r.activity_status || "");
      return ACTIVITY_STATUS_MAP[statusValue] || statusValue || "N/A";
    },
  },
      ];

      // Flatten records for export (one row per record)
      const flattenedRows = records.map((r: any) => {
        const row: Record<string, any> = {};
        exportFields.forEach((f) => {
          row[f.label] = f.get(r);
        });
        return row;
      });

      if (file_type === "csv") {
        const headers = exportFields.map((f) => f.label);
        const rows = flattenedRows.map((row) =>
          headers
            .map(
              (header) => `"${String(row[header] ?? "").replace(/"/g, '""')}"`,
            )
            .join(","),
        );
        const csv = "\uFEFF" + [headers.join(","), ...rows].join("\n");
        const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `attendance_export_${from_date}_to_${to_date}.csv`;
        a.click();
        URL.revokeObjectURL(url);
      }

      if (file_type === "xls") {
        // Use XLSX for Excel export
        const XLSX = await import("xlsx");
        const headers = exportFields.map((f) => f.label);
        const worksheet = XLSX.utils.json_to_sheet(flattenedRows, {
          header: headers,
        });
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "Attendance");
        XLSX.writeFile(
          workbook,
          `attendance_export_${from_date}_to_${to_date}.xls`,
        );
      }

      toast.success(`Exported ${flattenedRows.length} rows`);
      setIsExportModalOpen(false);
    } catch (error) {
      toast.error("Export failed");
    }
  };

  // console.log(selectedRowId);
  // Update the isStatusDisabled function
  const isStatusDisabled = (
    currentStatusCode: number,
    optionStatusCode: number,
    record: AttendanceRecord,
  ): boolean => {
    // All status options should be enabled when dropdown is enabled
    // No business logic restrictions for now
    if (optionStatusCode === 0) return true;
    return false;
  };

  // Get all available status options
  const getStatusOptions = () => {
    if (approvalStatuses.length > 0) {
      return approvalStatuses
        .filter((status) => {
          // Only include status codes 1-6 (Present, Absent, Leave, Idle, Holiday, Week Off)
          // Exclude code 0 (Submitted) and any others
          return status.code >= 1 && status.code <= 6;
        })
        .map((status) => {
          const displayNameMap: { [key: string]: string } = {
            P: "Present",
            A: "Absent",
            L: "Leave",
            IDLE: "Idle",
            H: "Holiday",
            WO: "Week Off",
          };

          const displayName =
            displayNameMap[status.name] || getStatusDisplay(status.code);

          return {
            code: status.code,
            name: displayName,
          };
        });
    }

    // Return empty array if no API data instead of fallback
    return [];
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
      pageSize: 20,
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
    setSelectedStatus(getStatusDisplay(record.status.code));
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
            error,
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
        },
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

    setIsProcessingAttendance(true);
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
    } finally {
      setIsProcessingAttendance(false); // End loading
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

    setIsProcessingAttendance(true);
    try {
      const location = await getCurrentLocation();
      await checkOut({
        latitude: location.latitude,
        longitude: location.longitude,
      });
    } catch (err) {
      console.error("Check-out error:", err);
    } finally {
      setIsProcessingAttendance(false); // End loading
    }
  };

  const handleAttendanceClick = () => {
    if (dayCompleted || isProcessingAttendance) return;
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
    recordId: number,
    action?: string,
    approvalStatus?: number,
  ) => {
    if (!canView && !hasFullAccess) {
      toast.error("You don't have permission to view attendance details");
      return;
    }

    // Update context state
    setSelectedRowId(recordId);

    // Create query parameters
    const params = new URLSearchParams();
    params.set("date", date);

    if (recordId) {
      params.set("id", recordId.toString());
    }
    params.set("tab", "type");

    // Navigate to detail page with query parameters
    router.push(`/admin/attendance/${employeeId}?${params.toString()}`);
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
        initialStatuses[record.id] = record.status.code;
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
    [sortField, sortDirection],
  );

  // Updated pagination handlers
  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const handlePageSizeChange = (size: number) => {
    setPageSize(size);
  };

  const toggleActionDropdown = (recordId: number, e?: React.MouseEvent) => {
    if (e) e.stopPropagation(); // Prevent row click when clicking action button

    // If clicking the same record's action button and status card is open, close it
    if (openActionDropdownId === recordId && showStatusCard) {
      setOpenActionDropdownId(null);
      setShowStatusCard(false);
    } else {
      // Otherwise, toggle the dropdown
      setOpenActionDropdownId((prevId) =>
        prevId === recordId ? null : recordId,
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
            <PermissionIcon className="w-12 h-12 text-[#5C5C5C] mb-2" />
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
            <SortSvg />
          </span>
        </div>
      </th>
    ),
    [handleSort],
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
      ),
    );
  };

  const [selectedRecord, setSelectedRecord] = useState<AttendanceRecord | null>(
    null,
  );
  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const handleImport = () => {
    setIsMenuOpen(false);
  };

  const handleExportClick = () => {
    setIsMenuOpen(false);
    setIsExportModalOpen(true);
  };

  interface CustomStatusSelectProps {
    record: AttendanceRecord;
    currentStatus: number;
    dropdownEnabled: boolean;
    onStatusSelect: (statusCode: number, statusName: string) => void;
  }

  const CustomStatusSelect: React.FC<CustomStatusSelectProps> = ({
    record,
    currentStatus,
    dropdownEnabled,
    onStatusSelect,
  }) => {
    const [isOpen, setIsOpen] = useState(false);

    // Get the status options
    const statusOptions = getStatusOptions();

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
          {getStatusDisplay(currentStatus)} {/* This shows in the button */}
          <div className="absolute pl-1 right-1 top-1/2 -translate-y-1/2 pointer-events-none">
            <TraingleDropdownIcon
              className={`w-2 h-2 mt-0.5 ${!dropdownEnabled ? "text-gray-400" : getStatusClasses(currentStatus).replace("border", "").split(" ")[0]} border-none mr-1`}
            />
          </div>
        </button>

        {isOpen && dropdownEnabled && (
          <div className="absolute left-0 mt-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-md shadow-lg z-50 min-w-[120px]">
            {statusOptions.map((status) => (
              <div
                className="flex gap-[6px] items-center px-2"
                key={status.code}
              >
                <button
                  onClick={() => handleSelect(status.code, status.name)}
                  disabled={isStatusDisabled(
                    currentStatus,
                    status.code,
                    record,
                  )}
                  className={`w-full text-left text-xs 2xl:text-sm cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700 first:rounded-t-md last:rounded-b-md ${getStatusClasses(status.code)} ${isStatusDisabled(currentStatus, status.code, record) ? "opacity-50 cursor-not-allowed" : ""} text-black font-light border-none`}
                >
                  {status.name} {/* Use the name from options array */}
                </button>
              </div>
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
              : record.status.code;

          // Role-based dropdown enable/disable logic
          const actionValue = record.action || "";
          let dropdownEnabled = false;
          if (role === pm) {
            if (actionValue === Submitted || actionValue === AppliedForLeave)
              dropdownEnabled = true;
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
              actionValue === Submitted ||
              actionValue === AppliedForLeave
            )
              dropdownEnabled = true;
          }

          const handleCustomStatusSelect = (
            statusCode: number,
            statusName: string,
          ) => {
            if (statusCode === 0 || statusName === "Submitted") return;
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
    [searchQuery, selectedStatuses, canApprove, hasFullAccess],
  );
  console.log(role);
  // console.log(showEdit);
  // Helper function to get status code from status name
  // Helper function to get status code from status name
  const getStatusCodeFromName = (statusName: string): number => {
    if (!statusName) return 0;

    // First check API options
    const statusOptions = getStatusOptions();
    const statusFromApi = statusOptions.find((s) => s.name === statusName);
    if (statusFromApi) return statusFromApi.code;

    // Fallback to manual mapping for statuses not in API
    const statusMap: { [key: string]: number } = {
      Submitted: 0,
      Present: 1,
      Absent: 2,
      Leave: 3,
      Idle: 4,
      Holiday: 5,
      "Week Off": 6,
      Absent_NA: 7,
      Incomplete: 8, // <-- Add this mapping
    };

    return statusMap[statusName] || 0;
  };
  const handleModalSubmit = async () => {
    if (!selectedRecord || !selectedStatus) return;
    try {
      // Get status code from the selected status name using only API options
      const statusOptions = getStatusOptions();
      const statusObj = statusOptions.find((s) => s.name === selectedStatus);

      if (!statusObj) {
        toast.error("Invalid status selected");
        return;
      }

      const statusCode = statusObj.code;

      console.log(
        "Submitting with status:",
        selectedStatus,
        "Code:",
        statusCode,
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
        status: statusCode,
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
    <div className=" bg-white dark:bg-gray-900 pb-1.5">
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
              <DropdownHeaderIcon
                className={`w-5 h-5 text-black transform transition-transform ${
                  isAttendanceDropdownOpen ? "rotate-180" : ""
                }`}
              />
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
              <DateIcon className="w-4 h-3.5 mr-1 text-gray-500 dark:text-gray-300" />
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
                      <DropdownHeaderIcon
                        className={`w-3 h-3 text-gray-600 transform transition-transform ${isYearDropdownOpen ? "rotate-180" : ""}`}
                      />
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
                      <DropdownHeaderIcon
                        className={`w-3 h-3 text-gray-600 transform transition-transform ${isMonthDropdownOpen ? "rotate-180" : ""}`}
                      />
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
              disabled={dayCompleted || isProcessingAttendance || isLoading}
              className={`px-2 py-0.5 gap-1 ${
                dayCompleted
                  ? "bg-gray-400 cursor-not-allowed"
                  : isCheckedIn
                    ? "bg-red-500 hover:bg-red-600  border-red-500"
                    : "bg-[#F7AC25] hover:bg-[#E8993F]  border-[#F7AC25]"
              }font-medium rounded-[3px] flex items-center text-sm text-white
    disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200`}
            >
              {isLoading || isProcessingAttendance ? (
                <>
                  <Loader2 className="animate-spin" size={16} />
                  <span>
                    {isProcessingAttendance ? "Processing..." : "Loading..."}
                  </span>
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
              <MoreHorizontal className="w-4 h-4 rotate-90" />
            </button>

            {isMenuOpen && (
              <div className="absolute right-0 mt-2 w-30 bg-white dark:bg-gray-800 rounded-md shadow-md border border-gray-200 dark:border-gray-700 z-50">
                <div className="py-1">
                  {/* <button
                    onClick={handleImport}
                    className="w-full text-left px-4 py-1 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                  >
                    <div className="flex gap-2">
                      <div>
                        <ImportIcon className="w-3.5 h-3.5 font-normal mt-1 text-blue-600" />
                      </div>
                      <div>Import</div>
                    </div>
                  </button> */}
                  <button
                    onClick={handleExportClick}
                    className="w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                  >
                    <div className="flex gap-2">
                      <div>
                        <ExportIcon className="w-3.5 h-3.5 mt-1 text-blue-600 font-normal" />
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
      <div className=" mb-2">
        <Filter
          onFilterChange={handleFilterChange}
          showKeyword={false}
          showAddFilter={false}
        />
      </div>

      {/* Table Container */}
      <div
        ref={tableContainerRef}
        className="border-t border-r border-l border-b-0 border-[#f1f1f1] "
      >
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
                  <SearchIcon
                    onClick={() => setIsSearchOpen(!isSearchOpen)}
                    className="w-4 h-4 text-[#2D2D2D] cursor-pointer hover:text-gray-800"
                  />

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
                    <PermissionIcon className="w-12 h-12 text-[#5C5C5C] mb-2" />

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
                    handleRowClick(
                      record.employee_id,
                      record.date,
                      record.id,
                      record.action, // Pass action
                      record.status.code, // Pass status code
                    )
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
                        title="View | Edit"
                      >
                        <MoreHorizontal className="w-3 h-3 rotate-90" />
                      </button>

                      {/* Action Dropdown Menu */}
                      {openActionDropdownId === record.id &&
                        !showStatusCard && (
                          <div
                            className={`absolute top-full mt-1 w-26  bg-white rounded-md shadow-lg border text-[#5C5C5C] z-50 ${showStatusCard ? "left-1/2 transform -translate-x-1/2" : ""}`}
                          >
                            <div className="flex flex-col">
                              {/* Always show View */}
                              <button
                                onClick={(e) => handleView(record, e)}
                                className="w-full flex  items-center text-left px-2 text-xs 2xl:text-sm text-[#5C5C5C] hover:bg-gray-100"
                              >
                                <div className="mt-2">
                                  {" "}
                                  <ViewIcon />
                                </div>
                                <div className="-ml-1">View </div>
                              </button>
                              {/* Role-based Edit logic */}
                              {(() => {
                                const actionValue = record.action || "";
                                console.log(
                                  "Role:",
                                  role,
                                  "Action:",
                                  actionValue,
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
                                    actionValue === approvedByPm ||
                                    actionValue === AppliedForLeave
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
                                      className="w-full flex gap-2 items-center text-left px-2 py-1 text-xs 2xl:text-sm text-[#5C5C5C] hover:bg-gray-100"
                                    >
                                      <div className="-mt-1">
                                        <EditIcon />
                                      </div>
                                      <div className="">Edit</div>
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

        <CustomizeColumnsModal
          isOpen={showColumnModal}
          onClose={() => setShowColumnModal(false)}
          columns={columnConfigs}
          selectedColumns={selectedColumns}
          onSave={(newColumns) => setSelectedColumns(newColumns as SortField[])}
        />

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
                {/* Modal Status Section */}
                <div className="flex gap-10 mt-5">
                  <div className="text-sm text-black font-normal mb-2">
                    New Status:
                  </div>
                  <div className="text-sm text-[#636363] font-normal">
                    {isEditMode ? (
                      <CustomStatusSelect
                        record={selectedRecord}
                        currentStatus={getStatusCodeFromName(selectedStatus)}
                        dropdownEnabled={true}
                        onStatusSelect={(statusCode, statusName) => {
                          setSelectedStatus(statusName);
                        }}
                      />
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
                        selectedRecord.status.code,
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
      </div>
      <div className="border-r border-l border-b border-t-0 border-[#f1f1f1]">
        {" "}
        {!isAttendanceloading && canView && currentRecords.length > 0 && (
          <Pagination
            currentPage={currentPage}
            totalCount={totalCount}
            pageSize={pageSize}
            totalPages={totalPages}
            isLoading={isAttendanceloading}
            onPageChange={handlePageChange}
            onPageSizeChange={handlePageSizeChange}
          />
        )}
      </div>
    </div>
  );
};

export default AttendanceStatus;
