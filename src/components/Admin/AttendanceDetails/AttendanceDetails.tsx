"use client";
import React, { useState, useEffect, useMemo } from "react";
import { useRouter, useParams } from "next/navigation";
import Lottie from "react-lottie-player";
import loadingSpinner from "@/assets/animations/Loading-Spinner.json";
import { useWorkSiteProgressByEmployeeAndDate } from "@/hooks/useAttendanceDetail";
import {
  useGeoTrackingByEmployeeAndDate,
  useWorkSitesByEmployeeAndDate,
  useWorkApprove,
} from "@/hooks/useAttendanceDetail";
import { useApproveAttendance } from "@/hooks/useAttendanceInfo";
import styles from "@/components/Admin/AttendanceDetails/WorkDetailComponent/reimbursement.module.css";
import { useSearchParams } from "next/navigation";
import GoogleMapComponent from "@/components/googleMap/GoogleMapComponent";
import { useAuthSession } from "@/hooks/useAuthSession";
import {
  admin,
  AppliedForLeave,
  ops,
  pm,
  Submitted,
} from "@/utils/constants";
import { toast } from "sonner";
import Breadcrumbs from "@/components/Breadcrumbs/Breadcrumb";
import {
  attendanceDetailHref,
  attendanceDetailLabel,
  AttendanceHref,
  attendanceLabel,
} from "@/utils/breadCrumbsConstant";
import {
  ApprovedByHR,
  approvedByOps,
  approvedByPm,
  hr,
} from "@/utils/constants";
import { formatTime } from "@/utils/helper";

interface MaterialItem {
  id: number;
  materialName: string;
  unit: string;
  materialCode: string;
  consumedQuantity: string;
}

import { useRef } from "react";
import {
  DateIcon,
  DropdownHeaderIcon,
  ListIcon,
  SignInIcon,
  SignOutIcon,
} from "../svg/svg";
import { useQueryClient } from "@tanstack/react-query";
import { Loader2, MapPin, MoreHorizontal } from "lucide-react";

import { reimbursementColumns } from "./WorkDetailComponent/ReburismedntColumn";
import { ReusableTable } from "../ui/WorkDetailTables/TableMain";
import {
  mapClaimsToRows,
  ReimbursementRow,
  TravelLogData,
} from "@/types/Reburisment";
import {
  useClaimApprove,
  useClaimsBySite,
} from "@/hooks/useReburismentWorkDetail";
import { TableActions } from "../ui/WorkDetailTables/TableActionSubmitCancel";
import {
  ApproveClaimsPayload,
} from "@/types/reburisment_workDetail";
import { TravelExpandedView } from "./WorkDetailComponent/TravelExpandedView";

const SliderToggle = ({
  value,
  onChange,
  disabled,
  onStatusChange,
  typeId,
  onRemarksChange,
  currentRemarks,
}: {
  value: boolean | null | undefined;
  onChange: (val: boolean) => void;
  disabled?: boolean;
  onStatusChange?: (typeId: number, status: 1 | 2) => void;
  typeId?: number;
  onRemarksChange?: (typeId: number, remarks: string) => void;
  currentRemarks?: string;
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState(0);
  const startX = useRef(0);
  const [localRemarks, setLocalRemarks] = useState(currentRemarks || "");

  /* ------------------ Sizes ------------------ */
  const WIDTH = 39;
  const HEIGHT = 18;
  const DOT = 15;
  const LEFT = 2;
  const CENTER = (WIDTH - DOT) / 2;
  const RIGHT = WIDTH - DOT - 2;

  /* ------------------ Drag Logic ------------------ */
  const startDrag = (x: number) => {
    if (disabled) return;
    setIsDragging(true);
    startX.current = x;
    setDragOffset(0);
  };

  const moveDrag = (x: number) => {
    if (!isDragging) return;
    const max = CENTER - LEFT;
    const delta = x - startX.current;
    setDragOffset(Math.max(-max, Math.min(max, delta)));
  };

  const endDrag = () => {
    if (!isDragging) return;
    setIsDragging(false);

    // Determine final action based on drag offset
    if (dragOffset > 6) {
      // Dragged right - Approve
      const newValue = true;
      onChange(newValue);
      if (typeId && onStatusChange) {
        onStatusChange(typeId, 1);
        if (onRemarksChange && localRemarks.trim()) {
          onRemarksChange(typeId, localRemarks);
        }
      }
    } else if (dragOffset < -6) {
      // Dragged left - Reject
      const newValue = false;
      onChange(newValue);
      if (typeId && onStatusChange) {
        onStatusChange(typeId, 2);
        if (onRemarksChange && localRemarks.trim()) {
          onRemarksChange(typeId, localRemarks);
        }
      }
    } else {
      // Returned to center - keep pending
      if (value === true) {
        onChange(true);
      } else if (value === false) {
        onChange(false);
      }
    }

    setDragOffset(0);
  };

  // Update local remarks when currentRemarks prop changes
  useEffect(() => {
    setLocalRemarks(currentRemarks || "");
  }, [currentRemarks]);

  /* ------------------ Mouse + Touch ------------------ */
  useEffect(() => {
    if (!isDragging) return;

    const mm = (e: MouseEvent) => moveDrag(e.clientX);
    const mu = () => endDrag();
    const tm = (e: TouchEvent) => moveDrag(e.touches[0].clientX);
    const tu = () => endDrag();

    window.addEventListener("mousemove", mm);
    window.addEventListener("mouseup", mu);
    window.addEventListener("touchmove", tm);
    window.addEventListener("touchend", tu);

    return () => {
      window.removeEventListener("mousemove", mm);
      window.removeEventListener("mouseup", mu);
      window.removeEventListener("touchmove", tm);
      window.removeEventListener("touchend", tu);
    };
  }, [isDragging, dragOffset]);

  /* ------------------ Styles ------------------ */
  const basePos = value === true ? RIGHT : value === false ? LEFT : CENTER;

  const bg = isDragging
    ? dragOffset > 0
      ? "bg-[#57A566]"
      : dragOffset < 0
        ? "bg-[#FF4242]"
        : "bg-gray-300"
    : value === true
      ? "bg-[#57A566]"
      : value === false
        ? "bg-[#FF4242]"
        : "bg-gray-300";

  const dotLeft = isDragging ? basePos + dragOffset : basePos;

  return (
    <div
      className="relative rounded-full select-none"
      style={{ width: WIDTH, height: HEIGHT }}
    >
      {/* Pill */}
      <div className={`absolute inset-0 rounded-full ${bg}`} />

      {/* Dot */}
      <div
        className="absolute bg-white rounded-full shadow-sm cursor-pointer"
        style={{
          width: DOT,
          height: DOT,
          top: 1,
          left: dotLeft,
          transition: isDragging ? "none" : "left 0.2s ease",
        }}
        onMouseDown={(e) => startDrag(e.clientX)}
        onTouchStart={(e) => startDrag(e.touches[0].clientX)}
      />
    </div>
  );
};

const HistoryPopover = ({ history }: { history: any[] }) => {
  const [isOpen, setIsOpen] = useState(false);
  const popoverRef = React.useRef<HTMLDivElement>(null);


  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        popoverRef.current &&
        !popoverRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const formatDate = (dateStr: string) => {
    if (!dateStr) return "-";

    const cleanDateStr = dateStr.replace(" T", "T");
    const d = new Date(cleanDateStr);

    if (isNaN(d.getTime())) return dateStr;

    return (
      d.toLocaleDateString("en-GB", { day: "2-digit", month: "short" }) + ", "
    );
  };

  return (
    <div className="relative inline-block" ref={popoverRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="p-1 text-[#0E3A7A] hover:bg-blue-50 rounded-full transition-colors"
      >
        <ListIcon />
      </button>

      {isOpen && (
        <div className="absolute right-0 z-50 w-60 mt-2 origin-top-right bg-white rounded-lg shadow-[0_4px_20px_rgba(0,0,0,0.15)] border border-gray-100 p-2">
          <div className="flex justify-between items-center mb-2">
            <h3 className="font-normal text-[14px] text-gray-900">
              Edit History
            </h3>
          </div>

          <div className="relative">
            <div className="space-y-4">
              {history.map((item, idx) => (
                <div key={idx} className="flex">
                  <div className="relative flex flex-col items-center mr-3">
                    <div className="w-2.5 h-2.5 bg-white border-2 border-[#D9D9D9] rounded-full z-10"></div>
                    {idx < history.length - 1 && (
                      <div className="absolute left-[5px] top-[10px] h-full w-[1px] bg-[#D9D9D9] z-0"></div>
                    )}
                  </div>

                  <div className="flex-1">
                    <div className="flex flex-wrap items-baseline gap-x-2">
                      <span className="font-normal text-black text-[12px]">
                        {item.role === "employee" ? "Field User" : item.role}
                      </span>
                      <span className="text-[11px] text-light font-light">
                        {formatDate(item.date)}
                        {formatTime(item.date)}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="font-normal text-black text-[12px]">
                        Added:
                      </span>
                      <span
                        className={`px-3 py-0.5 rounded text-center text-xs font-normal ${item.status === "Completed" ||
                          item.status === "COMPLETED" ||
                          item.status === "APPROVED"
                          ? "bg-[#48952A] text-white"
                          : item.status === "Rejected"
                            ? "bg-[#FDF1CE] text-black"
                            : "bg-[#D9A300] text-white"
                          }`}
                      >
                        {item.status
                          ? item.status.charAt(0).toUpperCase() +
                          item.status.slice(1).toLowerCase()
                          : ""}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
              {history.length === 0 && (
                <div className="text-center text-gray-500 text-sm">
                  No history available
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const AttendanceDetail: React.FC = () => {
  const { token, userInfo, status: sessionStatus } = useAuthSession();
  const router = useRouter();
  const params = useParams();
  const employeeId = Number(params?.id);
  const userRole = userInfo?.role;
  const searchParams = useSearchParams();
  const selectedDate = searchParams.get("date") as string;

  const [isApprovedByOps, setIsApprovedByOps] = useState(false);
  const [isApprovedByPM, setIsApprovedByPM] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isBatchMode, setIsBatchMode] = useState(false);
  const [materialList, setMaterialList] = useState<MaterialItem[]>([]);

  const [actionType, setActionType] = useState<"approve" | "reject" | null>(
    null,
  );
  const queryClient = useQueryClient();
  const [isActionLoading, setIsActionLoading] = useState(false);

  const isPM = userRole === pm || userRole === "PM";
  const isDH = userRole === ops || userRole === "OOPS" || userRole === "DH";
  const isHR = userRole === "Admin";

  const [checkedRows, setCheckedRows] = useState<number[]>([]);

  const tabs = [
    { key: "type", label: "Type/Activity" },
    // { key: "material", label: "Material List" },
    { key: "Reimbursement", label: "Reimbursement" },
    // { key: "wwc", label: "WWC Status" },
    // { key: "billing", label: "Billing Status" },
  ];

  interface ApprovalDropdownProps {
    attendanceId?: number;
  }

  const ApprovalDropdown: React.FC<ApprovalDropdownProps> = ({
    attendanceId,
  }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [selected, setSelected] = useState("Submitted");
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedStatusName, setSelectedStatusName] = useState("");
    const [remarks, setRemarks] = useState("");
    const dropdownRef = React.useRef<HTMLDivElement>(null);


    const { token, userInfo, status: sessionStatus } = useAuthSession();
    const userRole = userInfo?.role;

    const searchParams = useSearchParams();
    const approvalStatusFromParams = attendanceLogs?.status?.code || "";
    const actionFromParams = attendanceLogs?.action || "";
    const recordIdFromParams = String(users?.attendance_id || "");

    const { mutate: approveAttendanceMutation, isPending } =
      useApproveAttendance({
        onSuccess: async (data) => {
          if (data.success && data.code === 200) {
            toast.success("Attendance status updated successfully");
            // Invalidate both queries
            queryClient.invalidateQueries({
              queryKey: ["workSites"],
            });

            queryClient.invalidateQueries({
              queryKey: ["workSiteProgress"],
            });
            setIsModalOpen(false);
            setRemarks("");
          } else {
            toast.error(data.message || "Failed to update attendance status");
          }
        },
        onError: (error) => {
          toast.error(error.message || "Error updating attendance status");
          setIsModalOpen(false);
        },
      });

    // Define all possible status options (exclude Absent_NA)
    const options = [
      // "Submitted",
      "Present",
      "Absent",
      "Leave",
      "Idle",
      "Week Off",
      "Holiday",
      // "Absent_NA", // Add mapping for status code 7
      // "Incomplete",
    ];

    const getStatusName = (statusCode: number): string => {
      const statusMap: { [key: number]: string } = {
        0: "Submitted",
        1: "Present",
        2: "Absent",
        3: "Leave",
        4: "Idle",
        6: "Week Off",
        5: "Holiday",
        7: "Absent_NA", // Add mapping for status code 7
        8: "Incomplete",
      };
      return statusMap[statusCode] || "Submitted";
    };

    const getStatusCode = (statusName: string): number => {
      const statusMap: { [key: string]: number } = {
        Submitted: 0,
        Present: 1,
        Absent: 2,
        Leave: 3,
        Idle: 4,
        "Week Off": 6,
        Holiday: 5,
        Absent_NA: 7,
        Incomplete: 8,
      };
      return statusMap[statusName] || 0;
    };

    const getStatusClasses = (statusCode: number): string => {
      const classMap: { [key: number]: string } = {
        0: "text-gray-600 border border-gray-300",
        1: "text-[#48952A] border border-[#48952A]",
        2: "text-[#FF4646] border border-[#FF4646]",
        3: "text-[#E9AC12] border border-[#E9AC12]",
        4: "text-[#E9AC12] border border-[#E9AC12]",
        6: "text-gray-600 border border-gray-300",
        5: "text-[#E9AC12] border border-[#E9AC12]",
        7: "text-[#FF4646] border border-[#FF4646]",
        8: "text-[#E9AC12] border border-[#E9AC12]", // Style for status 8
      };
      return classMap[statusCode] || "text-gray-600 border border-gray-300";
    };

    useEffect(() => {
      if (approvalStatusFromParams) {
        let statusCode: number;

        // Handle different possible types
        if (typeof approvalStatusFromParams === "number") {
          statusCode = approvalStatusFromParams;
        } else if (typeof approvalStatusFromParams === "string") {
          // Parse string to number
          statusCode = parseInt(approvalStatusFromParams, 10);
          // Handle NaN case
          if (isNaN(statusCode)) {
            statusCode = 0;
          }
        } else {
          statusCode = 0;
        }

        const statusName = getStatusName(statusCode);
        setSelected(statusName);
      }
    }, [approvalStatusFromParams]);

    const shouldEnableDropdown = (): boolean => {
      if (!userRole || !actionFromParams) return false;

      const role = userInfo.role;
      const action = actionFromParams || "";

      if (role === pm) {
        return (
          action === Submitted ||
          action === "Submitted" ||
          action === AppliedForLeave
        );
      } else if (role === ops) {
        return action === approvedByPm;
      } else if (role === hr) {
        return action === approvedByOps;
      } else if (role === admin) {
        return (
          action === "Submitted" ||
          action === Submitted ||
          action === approvedByPm ||
          action === approvedByOps ||
          action === ApprovedByHR ||
          action === AppliedForLeave
        );
      }

      return false;
    };

    const isDropdownEnabled = shouldEnableDropdown();

    const getStyles = (status: string) => {
      switch (status) {
        case "Submitted":
          return "bg-gray-600 hover:bg-gray-700";
        case "Present":
          return "bg-[#4BAF47] hover:bg-[#3d9139]";
        case "Absent":
          return "bg-[#E74242] hover:bg-[#d63030]";
        case "Leave":
          return "bg-[#FFA000] hover:bg-[#e69000]";
        case "Idle":
          return "bg-[#FFA000] hover:bg-[#e69000]";
        case "Week Off":
          return "bg-[#6c757d] hover:bg-[#5a6268]";
        case "Holiday":
          return "bg-[#6f42c1] hover:bg-[#5a32a3]";
        case "Absent_NA":
          return "bg-[#E74242] hover:bg-[#d63030]";
        case "Incomplete":
          return "bg-[#FFA000] hover:bg-[#e69000]";
        default:
          return "bg-gray-600 hover:bg-gray-700";
      }
    };

    const handleStatusSelect = (statusName: string) => {
      if (sessionStatus !== "authenticated") {
        toast.error("Please wait or log in.");
        return;
      }

      if (!isDropdownEnabled) {
        toast.error(
          "You don't have permission to update this attendance status",
        );
        return;
      }

      setSelectedStatusName(statusName);
      setIsModalOpen(true);
      setIsOpen(false);
    };

    const handleModalSubmit = () => {
      if (!selectedStatusName) return;

      const statusCode = getStatusCode(selectedStatusName);

      let finalAttendanceId: number | null = null;

      if (recordIdFromParams) {
        const parsedId = parseInt(recordIdFromParams, 10);
        if (!isNaN(parsedId) && parsedId > 0) {
          finalAttendanceId = parsedId;
        }
      }

      if (!finalAttendanceId) {
        toast.error(
          "Cannot update attendance - attendance ID not found in URL",
        );
        return;
      }

      approveAttendanceMutation({
        attendanceId: finalAttendanceId,
        status: statusCode,
        remarks: remarks.trim(),
      });
    };

    useEffect(() => {
      function handleClickOutside(event: MouseEvent) {
        if (
          dropdownRef.current &&
          !dropdownRef.current.contains(event.target as Node)
        ) {
          setIsOpen(false);
        }
      }
      document.addEventListener("mousedown", handleClickOutside);
      return () =>
        document.removeEventListener("mousedown", handleClickOutside);
    }, []);



    return (
      <>
        <div className="relative inline-block text-left" ref={dropdownRef}>
          <button
            onClick={() => isDropdownEnabled && setIsOpen(!isOpen)}
            disabled={!isDropdownEnabled}
            className={`flex items-center justify-between w-[120px] px-2 text-[12px] font-normal text-white rounded-lg transition-colors shadow-sm ${getStyles(selected)} ${!isDropdownEnabled ? "opacity-50 cursor-not-allowed" : ""}`}
          >
            <span>{selected}</span>
            <DropdownHeaderIcon
              className={`w-3 h-3 ml-2 transition-transform duration-200 ${isOpen ? "rotate-180" : ""} ${!isDropdownEnabled ? "opacity-50" : ""}`}
            />
          </button>

          {isOpen && isDropdownEnabled && (
            <div className="absolute right-0 z-50 mt-1 w-[120px] bg-white rounded-lg shadow-lg border border-gray-100 py-1 overflow-hidden animate-in fade-in zoom-in-95 duration-100">
              {options.map((opt) => (
                <button
                  key={opt}
                  onClick={() => handleStatusSelect(opt)}
                  className="block w-full text-left px-2 text-[12px] text-gray-700 hover:bg-gray-50 hover:text-black transition-colors"
                >
                  {opt}
                </button>
              ))}
            </div>
          )}
        </div>

        {isModalOpen && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
            <div className="bg-white rounded-lg w-96">
              <h2 className="text-lg px-3 py-2 font-medium text-white mb-3 border-b border-stroke bg-gradient-to-r from-[#196ADF] to-[#0E3A79]">
                Update Attendance Status
              </h2>

              <div className="mb-4 px-3">
                <div className="flex gap-3 mb-2">
                  <div className="text-sm text-black font-medium">
                    Employee:
                  </div>
                  <div className="text-sm text-[#636363] font-normal">
                    {users?.name || "Unknown User"}
                  </div>
                </div>
                <div className="flex gap-[45px] mb-2">
                  <div className="text-sm text-[#1763D0] font-normal">
                    Date:
                  </div>
                  <div className="text-sm text-[#636363] font-normal">
                    {selectedDate}
                  </div>
                </div>
                <div className="border-b h-[1px] border-[#EBEBEB] mb-4"></div>

                <div className="flex gap-10 mb-4">
                  <div className="text-sm text-black font-normal">
                    New Status:
                  </div>
                  <div className="text-sm text-[#636363] font-normal">
                    <span
                      className={`px-2 py-1 text-sm font-medium rounded-full inline-block ${getStatusClasses(getStatusCode(selectedStatusName))}`}
                    >
                      {selectedStatusName}
                    </span>
                  </div>
                </div>

                <div className="flex gap-[58px]">
                  <div className="text-sm text-black font-normal">Remarks</div>
                  <div className="w-full">
                    <textarea
                      className="w-full border font-normal border-[#e3e3e3] rounded p-2 text-sm placeholder:text-[#b1b1b1] focus:ring-1 focus:ring-blue-400 focus:outline-none"
                      placeholder="Enter remarks..."
                      rows={3}
                      value={remarks}
                      onChange={(e) => setRemarks(e.target.value)}
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end space-x-2 px-3 py-2 mt-4 bg-[#F3F3F3]">
                <button
                  onClick={handleModalSubmit}
                  disabled={isPending}
                  className="px-4 py-1 text-sm font-medium text-white bg-[#1763D0] border border-transparent rounded-md hover:bg-[#1763D0] focus:outline-none focus:ring-offset-2 focus:ring-[#1763D0] disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center"
                >
                  {isPending ? (
                    <>
                      <Loader2 className="animate-spin mr-2" size={16} />
                      Updating...
                    </>
                  ) : (
                    "SUBMIT"
                  )}
                </button>
                <button
                  onClick={() => {
                    setIsModalOpen(false);
                    setRemarks("");
                  }}
                  disabled={isPending}
                  className="px-4 py-1 text-sm font-medium text-black bg-white border border-[#e3e3e3] rounded-md hover:bg-gray-50 focus:outline-none focus:ring-offset-2 focus:ring-black transition-colors"
                >
                  CANCEL
                </button>
              </div>
            </div>
          </div>
        )}
      </>
    );
  };

  const formatDateForAPI = (dateString: string | null) => {
    if (!dateString) {
      return new Date().toISOString().split("T")[0];
    }

    let date: Date;

    if (/^\d{4}-\d{2}-\d{2}$/.test(dateString)) {
      date = new Date(dateString);
    } else if (dateString.includes("/") || dateString.includes("-")) {
      const parts = dateString.split(/[\/\-]/);
      if (parts.length === 3) {
        const day = parts[0].padStart(2, "0");
        const month = parts[1].padStart(2, "0");
        const year = parts[2];
        const fullYear = year.length === 2 ? `20${year}` : year;
        date = new Date(`${fullYear}-${month}-${day}`);
      } else {
        return new Date().toISOString().split("T")[0];
      }
    } else {
      return new Date().toISOString().split("T")[0];
    }

    if (isNaN(date.getTime())) {

      return new Date().toISOString().split("T")[0];
    }

    return date.toISOString().split("T")[0];
  };

  const [expandedTravelRows, setExpandedTravelRows] = React.useState<
    Set<number>
  >(new Set());

  const handleExpandTravel = (rowIndex: number) => {
    setExpandedTravelRows((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(rowIndex)) {
        newSet.delete(rowIndex);
      } else {
        newSet.add(rowIndex);
      }
      return newSet;
    });
  };

  const columns = React.useMemo(
    () =>
      reimbursementColumns(isPM, isDH, expandedTravelRows, handleExpandTravel),
    [isPM, isDH, expandedTravelRows],
  );

  const [isLoading, setIsLoading] = useState(true);
  const SelectedTab =
    (searchParams.get("tab") as string) || (params?.tab as string);
  const [activeTab, setActiveTab] = useState<
    "material" | "type" | "reburisment" | "wwc" | "billing" | string
  >(SelectedTab);
  const formattedDate = formatDateForAPI(selectedDate);

  const {
    data: apiData,
    isError,
    isLoading: attendanceDataLoading,
    error,
  } = useWorkSitesByEmployeeAndDate(employeeId, formattedDate);
  const { data: geoData } = useGeoTrackingByEmployeeAndDate(
    employeeId,
    formattedDate,
  );
  const users = apiData?.data?.employee;
  const workSites = apiData?.data?.work_sites ?? [];
  const attendanceLogs = apiData?.data?.attendance_logs;

  const siteSegments = useMemo(() => {
    return workSites
      .filter(
        (w) =>
          typeof w.emp_marked_latitude === "number" &&
          typeof w.emp_marked_longitude === "number" &&
          typeof w.site?.latitude === "number" &&
          typeof w.site?.longitude === "number"
      )
      .map((w) => ({
        siteId: w.site.id,
        siteName: w.site.name,
        start: {
          lat: w.emp_marked_latitude as number,
          lng: w.emp_marked_longitude as number,
        },
        end: {
          lat: w.site.latitude as number,
          lng: w.site.longitude as number,
        },
      }));
  }, [workSites]);

  const haversineDistanceKm = (
    a: { lat: number; lng: number },
    b: { lat: number; lng: number }
  ) => {
    const toRad = (deg: number) => (deg * Math.PI) / 180;
    const R = 6371; // km
    const dLat = toRad(b.lat - a.lat);
    const dLng = toRad(b.lng - a.lng);
    const lat1 = toRad(a.lat);
    const lat2 = toRad(b.lat);

    const sinDLat = Math.sin(dLat / 2);
    const sinDLng = Math.sin(dLng / 2);
    const h =
      sinDLat * sinDLat +
      Math.cos(lat1) * Math.cos(lat2) * sinDLng * sinDLng;
    return 2 * R * Math.asin(Math.sqrt(h));
  };



  const geoTrackingCoords =
    geoData?.data
      ?.filter(
        (item) =>
          typeof item.latitude === "number" &&
          typeof item.longitude === "number"
      )
      .map((item) => ({
        lat: item.latitude,
        lng: item.longitude,
      })) ?? [];


  function getInitials(name?: string): string {
    if (!name) return "";

    const parts = name.trim().split(/\s+/);

    if (parts.length === 1) {
      return parts[0].charAt(0).toUpperCase();
    }

    return (
      parts[0].charAt(0).toUpperCase() +
      parts[parts.length - 1].charAt(0).toUpperCase()
    );
  }

  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [selectedsiteId, setselectedsiteId] = useState<number | null>(null);
  useEffect(() => {
    if (workSites && workSites.length > 0 && !selectedId) {
      setSelectedId(workSites[0].id);
    }
  }, [workSites, selectedId]);
  useEffect(() => {
    if (workSites && workSites.length > 0 && !selectedsiteId) {
      setselectedsiteId(workSites[0].site?.id ?? null);
    }
  }, [workSites, selectedsiteId]);

  const { data: workSiteProgressData } = useWorkSiteProgressByEmployeeAndDate(
    selectedId ?? workSites[0]?.id,
    employeeId,
    formattedDate,
  );

  const approveMutation = useClaimApprove();

  const hasTravelLogChanges = (
    currentLogs: TravelLogData[] = [],
    originalLogs: TravelLogData[] = [],
  ): boolean => {
    if (!currentLogs.length && !originalLogs.length) return false;
    if (currentLogs.length !== originalLogs.length) return true;

    return currentLogs.some((log, i) => {
      const original = originalLogs[i];
      if (!original) return true;

      return (
        log.pmApprovedAmount !== original.pmApprovedAmount ||
        log.pmRemarks !== original.pmRemarks ||
        log.dhApprovedAmount !== original.dhApprovedAmount ||
        log.dhRemarks !== original.dhRemarks
      );
    });
  };

  const handleSubmit = () => {
    // Merge tableData with originalData for unchanged rows
    const allRows = tableData.map((row, index) => {
      const original = originalData[index];

      // If row is changed, use tableData values, otherwise use originalData values
      const isChanged =
        // Normal (non-travel) approvals
        (isPM &&
          (row.pmApprovedAmount !== original.pmApprovedAmount ||
            row.pmRemarks !== original.pmRemarks)) ||
        (isDH &&
          (row.dhApprovedAmount !== original.dhApprovedAmount ||
            row.dhRemarks !== original.dhRemarks)) ||
        // ✅ Travel expanded approvals
        hasTravelLogChanges(row.travelLogs, original.travelLogs);

      if (isChanged) {
        return row; // Use changed values
      }

      // For unchanged rows, ensure we use the appropriate approved amount and remarks
      return {
        ...row,
        pmApprovedAmount: isPM
          ? original.pmApprovedAmount
          : row.pmApprovedAmount,
        pmRemarks: isPM ? original.pmRemarks : row.pmRemarks,
        dhApprovedAmount: isDH
          ? original.dhApprovedAmount
          : row.dhApprovedAmount,
        dhRemarks: isDH ? original.dhRemarks : row.dhRemarks,
      };
    });

    if (allRows.length === 0) {
      toast.info("No data to submit");
      return;
    }

    // ✅ AMOUNT VALIDATION (normal + travel)
    const invalidRow = allRows.find((row) => {
      // 🔹 Travel rows
      if (row.travelLogs?.length) {
        return row.travelLogs.some((log) => {
          const approved = isPM ? log.pmApprovedAmount : log.dhApprovedAmount;

          if (approved != null) {
            return approved > log.amount || approved < 0;
          }
          return false;
        });
      }

      // 🔹 Normal row
      const approved = isPM ? row.pmApprovedAmount : row.dhApprovedAmount;

      if (approved != null) {
        return approved > row.amount || approved < 0;
      }

      return false;
    });
      

    if (invalidRow) {
      const fieldName = isPM ? "PM Approved Amount" : "DH Approved Amount";
      toast.info(
        `${fieldName} cannot be greater than claimed amount and cannot be less than 0`,
      );
      return;
    }

    // ✅ BUILD PAYLOAD for ALL rows
    const rowsByClaimId = allRows.reduce(
      (acc, row) => {
        const claimId = row.claimId;
        if (!acc[claimId]) {
          acc[claimId] = [];
        }
        acc[claimId].push(row);
        return acc;
      },
      {} as Record<number, typeof allRows>,
    );

    const payload: ApproveClaimsPayload = {
      claims: Object.entries(rowsByClaimId).map(([claimId, rows]) => ({
        claim_id: parseInt(claimId),
        expenses: rows.flatMap((row) => {
          // Travel expenses
          if (row.travelLogs?.length) {
            return row.travelLogs.map((log) => ({
              expense_id: log.expense_id,
              amount: isPM
                ? log.pmApprovedAmount || 0
                : log.dhApprovedAmount || 0,
              remarks: isPM ? log.pmRemarks || "" : log.dhRemarks || "",
            }));
          }

          // Non-travel expense
          return [
            {
              expense_id: row.expenseId,
              amount: isPM
                ? row.pmApprovedAmount || 0
                : row.dhApprovedAmount || 0,
              remarks: isPM ? row.pmRemarks || "" : row.dhRemarks || "",
            },
          ];
        }),
      })),
    };

    approveMutation.mutate(payload);
  };

  const [tripKm, setTripKm] = useState<number>(0);
  const [siteDistances, setSiteDistances] = useState<Record<number, number>>({});
  const [activeSiteId, setActiveSiteId] = useState<number | null>(null);

  useEffect(() => {
    if (siteSegments.length === 0) return;

    setSiteDistances((prev) => {
      const next = { ...prev };
      siteSegments.forEach((seg) => {
        if (typeof next[seg.siteId] !== "number") {
          next[seg.siteId] = haversineDistanceKm(seg.start, seg.end);
        }
      });
      return next;
    });
  }, [siteSegments]);

  useEffect(() => {
    if (workSites.length > 0 && !activeSiteId) {
      setActiveSiteId(workSites[0].site?.id ?? null);
    }
  }, [workSites, activeSiteId]);
  const fetchMaterialData = () => {
    const mockMaterials: MaterialItem[] = [
      {
        id: 1,
        materialName: "Cable",
        unit: "Meters",
        materialCode: "540078681",
        consumedQuantity: "20 meters",
      },
      {
        id: 2,
        materialName: "Fiber",
        unit: "Meters",
        materialCode: "540078682",
        consumedQuantity: "15 meters",
      },
      {
        id: 3,
        materialName: "Routers",
        unit: "Pcs.",
        materialCode: "540078683",
        consumedQuantity: "2 Pcs.",
      },
      {
        id: 4,
        materialName: "Cable",
        unit: "Meters",
        materialCode: "540078681",
        consumedQuantity: "15 meters",
      },
    ];
    setMaterialList(mockMaterials);
  };

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      fetchMaterialData();
      setIsLoading(false);
    };

    if (sessionStatus === "authenticated" && employeeId) {
      fetchData();
    }
  }, [sessionStatus, employeeId]);

  const [statusText, setStatusText] = useState("");

  const { mutate: approveWork, isPending } = useWorkApprove({
    onSuccess: (res) => {
      setIsActionLoading(false);

      let isApproved: boolean | undefined;

      if (Array.isArray(res?.data)) {
        isApproved = res?.data[0]?.status === 1;
      } else {
        isApproved = res?.data?.status === 1;
      }

      toast.success(res.message);
      setStatusText(isApproved ? "Approved" : "Rejected");
      queryClient.invalidateQueries({ queryKey: ["workSites"] });
    },
    onError: (err) => {
      setIsActionLoading(false);
      toast.error(err.message || "Failed to process the request.");
      setStatusText("Failed");
    },
  });

  const Loader = () => (
    <div className="absolute inset-0 bg-white flex items-center justify-center z-50">
      <Lottie
        animationData={loadingSpinner}
        play
        loop
        style={{ width: 150, height: 150 }}
      />
    </div>
  );

  const shouldDisableButtons = () => {
    // Admin can always approve/reject, so don't disable for admin
    if (isHR) {
      return false;
    }

    if ((userRole === pm || userRole === admin) && isApprovedByPM) {
      return true;
    }

    if ((userRole === ops || userRole === admin) && isApprovedByOps) {
      return true;
    }
    if (isApprovedByPM && isApprovedByOps) {
      return true;
    }

    return false;
  };

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const handleImport = () => {
    setIsMenuOpen(false);
  };

  const handleExport = () => {
    setIsMenuOpen(false);
  };

  // Add these state variables to track type-level status and remarks
  const [typeStatuses, setTypeStatuses] = useState<Record<number, 1 | 2>>({});
  const [typeRemarks, setTypeRemarks] = useState<Record<number, string>>({});

  // Handler for type status changes
  const handleTypeStatusChange = (typeId: number, status: 1 | 2) => {
    if (isActionLoading || isBatchMode) return;
    if (!selectedId || !employeeId) {
      toast.error("Missing work site or employee ID.");
      return;
    }

    const remarks = typeRemarks[typeId]?.trim();

    setTypeStatuses((prev) => ({ ...prev, [typeId]: status }));

    approveWork([
      {
        work_site_id: selectedId,
        employee_id: employeeId,
        status: status,
        remarks: remarks,
        type_id: typeId,
      },
    ]);
  };
  // Determine effective site id: prefer query param `site_id` or `siteId`, else use selectedId or first work site
  const siteParam =
    searchParams.get("site_id") ?? searchParams.get("siteId") ?? params?.siteId;

  const siteIdFromQuery = siteParam ? Number(siteParam) : undefined;
  const effectiveSiteId =
    siteIdFromQuery ?? selectedId ?? workSites[0]?.site?.id;

  const {
    data,
    isLoading: reburismentIsLoading,
    isError: reburismentError,
  } = useClaimsBySite(selectedsiteId ?? workSites[0]?.site?.id);
  
  const [originalData, setOriginalData] = React.useState<ReimbursementRow[]>(
    [],
  );
  const [tableData, setTableData] = React.useState<ReimbursementRow[]>([]);

  useEffect(() => {
    if (data) {
      const mapped = mapClaimsToRows(data);
      setOriginalData(mapped); // 🔒 keep original
      setTableData(mapped); // ✏️ editable copy
    }
  }, [data]);
  const handleCancel = () => {
    setTableData(originalData); // 🔁 revert changes
  };
  const isDirty = React.useMemo(() => {
    if (originalData.length !== tableData.length) return true;

    return tableData.some((row, index) => {
      const original = originalData[index];

      // Check top-level fields
      const topLevelChanged =
        row.pmApprovedAmount !== original.pmApprovedAmount ||
        row.pmRemarks !== original.pmRemarks ||
        row.dhApprovedAmount !== original.dhApprovedAmount ||
        row.dhRemarks !== original.dhRemarks;

      // Check travel logs if it's a travel expense
      const isTravel =
        row.expenseType?.toLowerCase() === "travel" ||
        row.expenseType?.toLowerCase() === "travelling";

      if (isTravel) {
        const travelLogsChanged = hasTravelLogChanges(
          row.travelLogs || [],
          original.travelLogs || [],
        );
        return topLevelChanged || travelLogsChanged;
      }

      return topLevelChanged;
    });
  }, [tableData, originalData]);
  const getChangedRows = () => {
    return tableData.filter((row, index) => {
      const original = originalData[index];

      if (isPM) {
        return (
          row.pmApprovedAmount !== original.pmApprovedAmount ||
          row.pmRemarks !== original.pmRemarks
        );
      }

      if (isDH) {
        return (
          row.dhApprovedAmount !== original.dhApprovedAmount ||
          row.dhRemarks !== original.dhRemarks
        );
      }

      return false;
    });
  };

  // Handler for type remarks changes
  const handleTypeRemarksChange = (typeId: number, remarks: string) => {
    setTypeRemarks((prev) => ({ ...prev, [typeId]: remarks }));
  };

  const handleBatchAction = async (status: 1 | 2) => {
    setIsBatchMode(true);
    if (checkedRows.length === 0) {
      toast.error("Please select at least one row");
      return;
    }

    if (!selectedId || !employeeId) {
      toast.error("Missing work site or employee ID.");
      return;
    }

    // Get work type data
    const workTypes = workSiteProgressData?.data?.work_type || [];

    // For admin, skip eligibility checks
    if (!isHR) {
      // Double-check that all selected rows are eligible (only for PM/DH, not admin)
      const ineligibleRows = checkedRows.filter((typeId) => {
        const typeData = workTypes.find((item) => item.id === typeId);
        if (!typeData) return true;

        if (isPM) {
          const pmStatus = typeData.pm?.status;
          return (
            pmStatus !== 0 &&
            pmStatus !== undefined &&
            typeData.admin?.status !== 0
          );
        } else if (isDH) {
          return typeData.admin?.status !== 0;
        }
        return true;
      });

      if (ineligibleRows.length > 0) {
        toast.error(`Cannot process  already processed`);
        setCheckedRows((prev) =>
          prev.filter((id) => !ineligibleRows.includes(id)),
        );
        return;
      }
    }

    setIsActionLoading(true);
    setActionType(status === 1 ? "approve" : "reject");

    try {
      const batchRequests = checkedRows.map((typeId) => {
        const remarks = typeRemarks[typeId]?.trim();

        return {
          work_site_id: selectedId,
          employee_id: employeeId,
          status: status,
          remarks: remarks,
          type_id: typeId,
        };
      });

      await approveWork(batchRequests);

      checkedRows.forEach((typeId) => {
        setTypeStatuses((prev) => ({ ...prev, [typeId]: status }));
      });

      setCheckedRows([]);
    } catch (error) {
      toast.error("Failed to process some items");
    } finally {
      setIsActionLoading(false);
      setIsBatchMode(false);
    }
  };
  const buildHistory = (
    workType: any,
    approvalStatusMap: Record<number, string>,
  ) => {
    const history: any[] = [];

    // Field User (based on main status)
    if (workType.status?.code === 5) {
      history.push({
        role: "employee",
        status: "Completed",
        date: workType?.work_ended_at || "",
      });
    }
    if (workType.status?.code === 3) {
      history.push({
        role: "employee",
        status: "Pending",
        date: workType?.work_ended_at || "",
      });
    }
    // PM
    if (workType.pm && workType.pm.status !== 0) {
      history.push({
        role: "Project Manager",
        status: approvalStatusMap[workType.pm.status],
        date: workType.pm?.approved_at || "",
      });
    }

    // OPS
    if (workType.ops && workType.ops.status !== 0) {
      history.push({
        role: "Delivery Head",
        status: approvalStatusMap[workType.ops.status],
        date: workType.ops?.approved_at || "",
      });
    }

    // ADMIN
    if (workType.admin && workType.admin.status !== 0) {
      history.push({
        role: "Admin",
        status: approvalStatusMap[workType.admin.status],
        date: workType.admin?.approved_at || "",
      });
    }

    return history;
  };
  if (sessionStatus === "loading" || isLoading || attendanceDataLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Loader />{" "}
      </div>
    );
  }

  return (
    <div>
      <div className="flex-1 font-inter">
        <div className=" bg-white dark:bg-gray-900 ">
          <div className="flex justify-between items-center mb-1 mt-[-10px]">
            <div className="flex items-center space-x-2">
              <button className="flex items-center text-xl 2xl:text2xl font-medium bg-transparent border-none outline-none appearance-none cursor-pointer text-black">
                <span>Work Detail</span>
              </button>
            </div>
            <div className="flex items-center space-x-1">
              <div>
                <Breadcrumbs
                  items={[
                    { label: attendanceLabel, href: AttendanceHref },
                    {
                      label: attendanceDetailLabel,
                      href: attendanceDetailHref(employeeId, selectedDate),
                    },
                  ]}
                />
              </div>
            </div>
          </div>
          <div className="border border-[#E5EDF9] rounded-[8px] mb-1 ">
            <div className="flex justify-between px-2">
              <div className="flex flex-col py-2">
                <div className="flex items-start gap-3">
                  <div className="w-14 h-14 bg-[rgba(100,121,171,0.19)]  rounded-full flex items-center justify-center text-xl font-semibold text-[rgba(7, 28, 80, 0.44)] ">
                    {getInitials(users?.name) || ""}
                  </div>
                  <div>
                    <h4 className="text-[18px] font-semibold text-[#000000] mb-1 mt-1">
                      {users?.name || ""}
                    </h4>
                    <p className="text-[14px] mt-1 leading-[100%] tracking-[0] text-black/50 font-normal">
                      {users?.designation || ""}
                    </p>
                    <p className="text-[#000000]/50 mt-1 text-[14px] leading-[100%] tracking-[0] ">
                      {users?.phone || ""}
                    </p>
                  </div>
                </div>
                <div className="flex gap-1 mt-3 pr-[1px]">
                  <span className="text-[14px] leading-[100%] tracking-[0] text-[#071c50] font-normal opacity-50">
                    Reported to:
                  </span>
                  <div className="flex items-center gap-1 bg-[#EDEDED] rounded-full h-5 -mt-1 text-[11.68px] ">
                    <div className="w-4.5 h-4.5 bg-gray-300 rounded-full overflow-hidden">
                      <img
                        src="/images/icon/profile.jpg"
                        alt="Profile"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <span className="text-[11.68px] font-semibold pr-1">
                      {users?.reporting_manager?.name}
                    </span>
                  </div>
                  <div className="text-[#7d9be7] leading-[100%]  tracking-[0] font-semibold text-[14px] ml-1">
                    {users?.circle?.name}
                  </div>
                </div>
              </div>

              <div className="flex flex-col py-1 text-[#071c50] pl-18 border-l border-[#e5edf9] pr-6">
                <div className="">
                  <div className="grid grid-cols-[120px_1fr] items-center mb-1">
                    <span className="text-[16px] text-[#0E3A7A] font-semibold ">
                      Today Status
                    </span>
                    <div className="text-[14px] font-normal  flex items-center gap-1">
                      <div>
                        {" "}
                        <DateIcon className="w-3.5 h-3.5 text-[rgb(14,58,122)]" />
                      </div>
                      <div>{selectedDate}</div>
                    </div>
                  </div>

                  <div className="grid grid-cols-[120px_1fr] items-center mb-1">
                    <div className="text-[14px]  leading-[100%] text-[#071c50] tracking-[0] font-normal opacity-50">
                      Sign In Time
                    </div>
                    <div className=" flex items-center gap-1 text-[11.68px] mb-0.5 text-[#0E3A7A] font-semibold  bg-[#EDEDED] rounded-full h-4 px-2">
                      <div>
                        <SignInIcon />
                      </div>
                      <div>
                        {" "}
                        {users?.signin_time
                          ? formatTime(users?.signin_time)
                          : "N/A"}
                      </div>
                    </div>
                  </div>
                  <div className="grid grid-cols-[120px_1fr] items-center ">
                    <div className="text-[14px]  leading-[100%] text-[#071c50]  tracking-[0] font-normal opacity-50">
                      Sign Out Time
                    </div>
                    <div className="flex items-center gap-1 text-[11.68px] mb-0.5  bg-[#EDEDED] rounded-full h-4 px-2 text-[#0E3A7A] font-semibold">
                      <div>
                        {" "}
                        <SignOutIcon />
                      </div>
                      <div>
                        {" "}
                        {users?.signout_time
                          ? formatTime(users?.signout_time)
                          : "N/A"}
                      </div>
                    </div>
                  </div>
                  <div className="grid grid-cols-[120px_1fr] items-center">
                    {/* Label */}
                    <span className="text-[14px] text-[#071c50]  tracking-[0] font-normal opacity-50">
                      Approval
                    </span>

                    {/* Custom Dropdown Component */}
                    <div className="flex justify-start mt-1">
                      <ApprovalDropdown />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="flex flex-col border border-[#E5EDF9] rounded-[8px]">
            <div className="  px-2 py-3   bg-white mb-1  ">
              <h3 className="text-base font-medium text-[#071C50] mb-1  mx-2 w-[200px] ">
                <div
                  className="relative 
      after:content-['']
      after:absolute after:left-0 after:-bottom-0.5
      after:w-1/4 after:h-[1px]
      after:bg-[#F77E16]"
                >
                  Sites Visit Today
                </div>
              </h3>
              <div className="flex gap-1 ">
                <div className="flex-1 mt-1">
                  {workSites.length === 0 ? (
                    <div className="py-10 text-center text-blue-light-8 opacity-60 text-sm border border-[#E5EDF9] rounded-lg mx-2">
                      No sites visited today
                    </div>
                  ) : (workSites.map((visit, index) => (
                    <div
                      key={visit.id}
                      onClick={() => {
                        setSelectedId(visit.id);
                        setselectedsiteId(visit.site?.id || null);
                        setActiveSiteId(null);
                        setTimeout(() => {
                          setActiveSiteId(visit.site?.id || null);
                        }, 0);

                      }}
                      className="mb-3 py-3 hover:bg-[#F5F5F5] bg-white shadow-[0px_4px_4px_0px_#5A5A5A40] px-2 mx-1 rounded-[8px] cursor-pointer transition-all duration-200 border border-[#E5EDF9]"
                    >

                      <div className="flex items-center gap-3 mb-1">
                        <span className=" text-black px-2 py-1 border bg-white rounded-full text-xs font-medium w-6 h-6 flex items-center justify-center">
                          {index + 1}
                        </span>
                        <span className="text-[#F77E16] font-medium text-[15.71px]">
                          {visit?.site?.site_id}
                        </span>
                      </div>


                      <div className="flex items-center mb-3 gap-2 ml-9 mt-1">
                        <span className=" text-gray-500 text-sm">
                          Distance:{" "}
                          {siteDistances[visit.site.id]
                            ? `${siteDistances[visit.site.id].toFixed(2)} km`
                            : "--"}
                        </span>

                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setActiveSiteId(null);
                            setTimeout(() => {
                              setActiveSiteId(visit.site?.id || null);
                            }, 0);

                          }}
                          className="flex items-center gap-1 text-sm text-blue-600 hover:text-blue-800"
                          title="View site route on map"
                        >
                          <MapPin size={14} />
                          Map
                        </button>
                      </div>


                        <div className="flex justify-between text-[13.75px] text-black">
                          <div className="ml-9">
                            <div className=" text-[13.75px] font-normal">
                              Project
                            </div>
                            <div className="font-light text-[13.75px]">
                              {visit?.project?.name || ""}
                            </div>
                          </div>

                          <div>
                            <div className=" text-[13.75px] font-normal">
                              Visit No
                            </div>
                            <div className="font-light text-[13.75px]">
                              {visit?.visit_number}
                            </div>
                          </div>

                          <div>
                            <div className=" text-[13.75px] font-normal">
                              Start Time
                            </div>
                            <div className="font-light text-[13.75px]">
                              {formatTime(visit?.start_time || "")}
                            </div>
                          </div>
                          <div>
                            <div className=" text-[13.75px] font-normal">
                              End Time
                            </div>
                            <div className="font-light text-[13.75px]">
                              {formatTime(visit?.end_time || "")}
                            </div>
                          </div>

                          <div>
                            <div className=" text-[13.75px] font-normal whitespace-nowrap">
                              Lat.
                            </div>
                            <div className="font-light text-[13.75px] whitespace-nowrap">
                              {visit?.site?.latitude}
                            </div>
                          </div>
                          <div>
                            <div className=" text-[13.75px] font-normal whitespace-nowrap">
                              Lat. Actual
                            </div>
                            <div className="font-light text-[13.75px] whitespace-nowrap">
                              {visit?.emp_marked_latitude}
                            </div>
                          </div>
                          <div className="">
                            <div className=" text-[13.75px] font-normal whitespace-nowrap">
                              Long.
                            </div>
                            <div className="font-light text-[13.75px] whitespace-nowrap">
                              {visit?.site?.longitude}
                            </div>
                          </div>
                          <div className="mr-2">
                            <div className=" text-[13.75px] font-normal whitespace-nowrap">
                              Long. Actual
                            </div>
                            <div className="font-light text-[13.75px] whitespace-nowrap">
                              {visit?.emp_marked_longitude}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                <div className="w-[340px]  ">
                  <div className="text-black font-medium text-[15.71px] flex justify-between -mt-7 mb-2">
                    <div
                      className="relative 
      after:content-['']
      after:absolute after:left-0 after:-bottom-0.5
      after:w-1/2 after:h-[1px]
      after:bg-[#F77E16]"
                    >
                      Trip Km : {tripKm.toFixed(2)}
                    </div>

                    <div className="text-[14px] font-normal">
                      Total Hours : {users?.total_working_hours || "0:00"} hrs
                    </div>
                  </div>

                  <div className="mt-1">
                    <GoogleMapComponent
                      coords={geoTrackingCoords}
                      siteSegments={siteSegments}
                      activeSiteId={activeSiteId}
                      zoom={14}
                      onDistanceCalculated={(km) => setTripKm(km)}
                      onSiteDistanceCalculated={(siteId, km) =>
                        setSiteDistances((prev) => ({ ...prev, [siteId]: km }))
                      }
                      className="h-[220px] border border-[#E5EDF9]"
                    />



                  </div>
                </div>
              </div>
            </div>
            <div className="border border-[#E5EDF9] rounded-[8px] mx-2 px-2 py-3 mb-2">
              {/* Tabs */}
              <div className="flex space-x-6 justify-between">
                <div className="flex space-x-6">
                  {tabs.map((tab) => (
                    <button
                      key={tab.key}
                      onClick={() => setActiveTab(tab.key)}
                      className={`relative pb-1 text-[15.71px] font-normal transition-colors ${activeTab === tab.key
                        ? "text-black after:absolute after:bottom-[1px] after:left-0 after:w-full after:h-[1px] after:bg-[#F77E16]"
                        : "text-gray-500 hover:text-black"
                        }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>
              {/* Description */}
              <p className="text-sm text-black mb-2 mx-1 mt-2">
                Description from the employee or user regarding the material use
                will mention in this place.
              </p>
              {/* Conditional Rendering */}
              {activeTab === "material" && (
                <div>
                  <table className="w-full [&>thead>tr>th]:py-2 [&>tbody>tr>td]:py-2 mx-1 border border-[#E5EDF9]">
                    <thead className="border-b border-[#E5EDF9]">
                      <tr>
                        <th className="px-2 text-center text-[15.71px] font-semiBold text-[#071C50]">
                          Sr.No.
                        </th>
                        <th className="px-2 text-center text-[15.71px] font-semiBold text-[#071C50]">
                          Material Name
                        </th>
                        <th className="px-2 text-center text-[15.71px] font-semiBold text-[#071C50]">
                          Unit
                        </th>
                        <th className="px-2 text-center text-[15.71px] font-semiBold text-[#071C50]">
                          Material Code
                        </th>
                        <th className="px-2 text-center text-[15.71px] font-semiBold text-[#071C50]">
                          Consumed Quantity
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {materialList.map((item, index) => (
                        <tr
                          key={item.id}
                          className="bg-white border-b border-[#E5EDF9] hover:bg-gray-50 text-xs transition-colors duration-200"
                        >
                          <td className="px-2 text-[15.71px] text-[#071C50] font-semibold text-center">
                            {index + 1}
                          </td>
                          <td className="px-2 text-[15.71px] text-[#071C50] font-normal opacity-50 text-center">
                            {item.materialName || ""}
                          </td>
                          <td className="px-2 text-[15.71px] text-[#071C50] font-normal opacity-50 text-center">
                            {item.unit}
                          </td>
                          <td className="px-2 text-[15.71px] text-[#071C50] font-normal opacity-50 text-center">
                            {item.materialCode || ""}
                          </td>
                          <td className="px-2 text-[15.71px] text-[#071C50] font-normal opacity-50 text-center">
                            {item.consumedQuantity || ""}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}{" "}
              {activeTab === "type" && (
                // Replace the entire Type/Activity table section (from line 1118 to the end) with this:

                <div>
                  {/* Select All/Row Checkbox Logic */}
                  {(() => {
                    // Get work type data
                    const workTypes =
                      workSiteProgressData?.data?.work_type || [];
                    const allIds = workTypes.map((item) => item.id);

                    // Helper function to check if a row is eligible for selection
                    const isRowEligibleForSelection = (
                      typeData: any,
                    ): boolean => {
                      if (!typeData) return false;

                      if (isPM) {
                        const pmStatus = typeData.pm?.status;
                        return pmStatus === 0 || pmStatus === undefined;
                      } else if (isDH) {
                        const dhStatus = typeData.ops?.status;
                        return true;
                      } else if (isHR) {
                        // Admin can only select if admin.status === 0
                        return true;
                      }

                      return false;
                    };

                    // Helper function to check if all rows are eligible
                    const areAllRowsEligible = (): boolean => {
                      if (workTypes.length === 0) return false;

                      return workTypes.every((typeData) =>
                        isRowEligibleForSelection(typeData),
                      );
                    };

                    const allEligible = areAllRowsEligible();
                    const allChecked =
                      allEligible && checkedRows.length === allIds.length;

                    // --- Handlers ---
                    const handleHeaderCheck = (
                      e: React.ChangeEvent<HTMLInputElement>,
                    ) => {
                      if (e.target.checked) {
                        // Get only eligible rows (not disabled) based on current user role
                        const eligibleIds = workTypes
                          .filter((typeData) => {
                            // Check if row is disabled based on role
                            const isWorkPending = typeData.status === null;

                            if (isPM) {
                              // For PM: row is disabled if PM has already processed OR work is pending
                              const pmStatus = typeData.pm?.status;
                              return !(
                                (pmStatus !== 0 && pmStatus !== undefined) ||
                                isWorkPending
                              );
                            } else if (isDH) {
                              // For DH: row is disabled if DH has already processed OR PM hasn't processed OR work is pending
                              const pmStatus = typeData.pm?.status;
                              const dhStatus = typeData.ops?.status;
                              return !(pmStatus === 0 || isWorkPending);
                            } else if (isHR) {
                              // For Admin: row is disabled if admin has already processed OR work is pending

                              return !isWorkPending;
                            }

                            return false;
                          })
                          .map((item) => item.id);

                        setCheckedRows(eligibleIds);

                        // Show message if not all rows were selected
                        if (eligibleIds.length < workTypes.length) {
                          const disabledCount =
                            workTypes.length - eligibleIds.length;
                          // toast.info(
                          //   `${disabledCount} of ${workTypes.length} items cannot be selected (already processed or pending).`
                          // );
                        }
                      } else {
                        setCheckedRows([]);
                      }
                    };

                    const handleRowCheck =
                      (id: number) =>
                      (e: React.ChangeEvent<HTMLInputElement>) => {
                        // Find the type data for this row
                        const typeData = workTypes.find(
                          (item) => item.id === id,
                        );

                          if (!typeData) {
                            e.preventDefault();
                            return;
                          }

                          // Check if row is disabled based on role
                          const isWorkPending = typeData.status === null;

                          let isDisabled = false;

                          if (isPM) {
                            const pmStatus = typeData.pm?.status;
                            isDisabled =
                              (pmStatus !== 0 && pmStatus !== undefined) ||
                              isWorkPending;
                          } else if (isDH) {
                            const pmStatus = typeData.pm?.status;
                            const dhStatus = typeData.ops?.status;
                            isDisabled = pmStatus === 0 || isWorkPending;
                          } else if (isHR) {
                            isDisabled = isWorkPending;
                          }

                          // Prevent checking if row is disabled
                          if (isDisabled) {
                            e.preventDefault();
                            toast.error(
                              "This item cannot be selected (already processed or pending)."
                            );
                            return;
                          }

                          // If all checks pass, update the checked rows
                          if (e.target.checked) {
                            setCheckedRows((prev) => [...prev, id]);
                          } else {
                            setCheckedRows((prev) =>
                              prev.filter((rowId) => rowId !== id)
                            );
                          }
                        };

                    // Get status text helper
                    const getStatusText = (
                      status: number | undefined | null,
                    ) => {
                      if (status === 0) return "Pending";
                      if (status === 1) return "Approved";
                      if (status === 2) return "Rejected";
                      return "Pending";
                    };

                    return (
                      <table className="w-full [&>thead>tr>th]:py-2 [&>tbody>tr>td]:py-2 mx-1 border border-[#E5EDF9] ">
                        <thead className=" border-b border-[#E5EDF9]">
                          <tr>
                            <th className="px-2 text-center text-[15.71px] font-semiBold text-[#071C50] ">
                              {(() => {
                                if (isPM || isDH || isHR) {
                                  // Calculate which rows are selectable (not disabled)
                                  const selectableRows = workTypes.filter(
                                    (typeData) => {
                                      const isWorkPending =
                                        typeData.status === null;

                                      if (isPM) {
                                        const pmStatus = typeData.pm?.status;
                                        return !(
                                          (pmStatus !== 0 &&
                                            pmStatus !== undefined) ||
                                          isWorkPending
                                        );
                                      } else if (isDH) {
                                        const pmStatus = typeData.pm?.status;
                                        const dhStatus = typeData.ops?.status;
                                        return !(
                                          (dhStatus !== 0 &&
                                            dhStatus !== undefined) ||
                                          pmStatus === 0 ||
                                          isWorkPending
                                        );
                                      } else if (isHR) {
                                        return !isWorkPending;
                                      }

                                      return false;
                                    },
                                  );

                                  const selectableIds = selectableRows.map(
                                    (item) => item.id,
                                  );
                                  const allSelectableChecked =
                                    selectableIds.length > 0 &&
                                    selectableIds.every((id) =>
                                      checkedRows.includes(id),
                                    );

                                  // Check if any rows are disabled
                                  const anyRowDisabled =
                                    workTypes.length > selectableIds.length;

                                  return (
                                    <input
                                      type="checkbox"
                                      checked={allSelectableChecked}
                                      onChange={handleHeaderCheck}
                                      aria-label="Select all rows"
                                      disabled={selectableIds.length === 0}
                                      aria-disabled={selectableIds.length === 0}
                                    />
                                  );
                                }

                                return null;
                              })()}
                            </th>
                            <th className="px-2 text-center text-[15.71px] font-semiBold text-[#071C50] ">
                              Sr.No.
                            </th>
                            <th className="px-2 text-center text-[15.71px] font-semiBold text-[#071C50]">
                              Type
                            </th>
                            <th className="px-2 text-center text-[15.71px] font-semiBold text-[#071C50]">
                              Activity
                            </th>
                            <th className="px-2 text-center text-[15.71px] font-semiBold text-[#071C50]">
                              Status
                            </th>
                            <th className="px-2 text-center text-[15.71px] font-semiBold text-[#071C50]">
                              Remarks
                            </th>
                            <th className="px-2 text-center text-[15.71px] font-semiBold text-[#071C50]">
                              PM Status
                            </th>
                            <th className="px-2 text-center text-[15.71px] font-semiBold text-[#071C50]">
                              PM Remarks
                            </th>
                            <th className="px-2 text-center text-[15.71px] font-semiBold text-[#071C50]">
                              DH Status
                            </th>
                            <th className="px-2 text-center text-[15.71px] font-semiBold text-[#071C50]">
                              DH Remarks
                            </th>
                            <th className="px-2 text-center text-[15.71px] font-semiBold text-[#071C50]">
                              View Edit History
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {workTypes.length > 0 ? (
                            workTypes.map((typeData, index) => {
                              // Status codes are numbers: 0 = PENDING, 1 = APPROVED, 2 = REJECTED
                              const pmStatus = typeData.pm?.status;
                              const dhStatus = typeData.ops?.status;
                              let isCheckboxDisabled = false;
                              let showCheckbox = false;

                              if (isPM) {
                                // For PM: show checkbox and disable if PM status is not pending or admin status !== 0
                                showCheckbox = true;
                                isCheckboxDisabled =
                                  (pmStatus !== 0 && pmStatus !== undefined) ||
                                  typeData.status === null ||
                                  typeData.admin?.status !== 0;
                              } else if (isDH) {
                                // For DH: show checkbox and disable if DH status is not pending or admin status !== 0
                                showCheckbox = true;
                                isCheckboxDisabled =
                                  pmStatus === 0 ||
                                  typeData.status === null ||
                                  typeData.admin?.status !== 0;
                              } else if (isHR) {
                                // Admin: show checkbox only if admin.status === 0
                                showCheckbox = true;
                                isCheckboxDisabled = typeData.status === null;
                              }

                              return (
                                <tr
                                  key={typeData.id}
                                  className="bg-white border-b border-[#E5EDF9] hover:bg-gray-50 text-xs transition-colors duration-200"
                                >
                                  <td className="px-2 py-3 text-center">
                                    {showCheckbox && (
                                      <input
                                        type="checkbox"
                                        className={`rounded border-gray-300 text-blue-600 focus:ring-blue-500 ${isCheckboxDisabled
                                          ? "cursor-not-allowed opacity-50"
                                          : ""
                                          }`}
                                        checked={checkedRows.includes(
                                          typeData.id,
                                        )}
                                        onChange={handleRowCheck(typeData.id)}
                                        disabled={isCheckboxDisabled}
                                        aria-label={`Select row ${index + 1}`}
                                        aria-disabled={isCheckboxDisabled}
                                      />
                                    )}
                                  </td>
                                  <td className="px-2 py-3 text-center text-[14px] text-[#000000] font-semibold">
                                    {index + 1}
                                  </td>
                                  <td className="px-2 py-3 text-center text-[14px] text-[#071C50] font-normal opacity-50">
                                    {typeData.name || "-"}
                                  </td>
                                  <td className="px-2 py-3 text-center text-[14px] text-[#071C50] font-normal opacity-50 max-w-[200px]">
                                    {typeData.activities
                                      ?.map((activity) => activity.name)
                                      .join(", ") || "-"}
                                  </td>

                                  <td className="px-1 py-2 text-center">
                                    <div className="flex justify-center">
                                      {typeData.status?.code === 3 ? (
                                        <span className="text-[14px] font-normal text-[#E9AC12]">
                                          Pending
                                        </span>
                                      ) : typeData.status?.code === 5 ? (
                                        <span className="text-[14px] font-normal text-[#48952A]">
                                          Completed
                                        </span>
                                      ) : (
                                        <span className="text-[14px] font-normal text-gray-500">
                                          Work yet to start
                                        </span>
                                      )}
                                    </div>
                                  </td>
                                  <td className="px-2 py-3 text-center text-[14px] text-[#071C50] font-normal opacity-50">
                                    {typeData?.employee_remarks || "-"}
                                  </td>

                                  {/* --- PM STATUS COLUMN --- */}
                                  <td className="px-2 py-3 text-center">
                                    <div className="flex justify-center items-center">
                                      {pmStatus === 0 &&
                                        isPM &&
                                        typeData.admin?.status === 0 &&
                                        typeData.status !== null ? (
                                        <SliderToggle
                                          value={
                                            typeStatuses[typeData.id] === 1
                                              ? true
                                              : typeStatuses[typeData.id] === 2
                                                ? false
                                                : null
                                          }
                                          onChange={(val) => {
                                            // This is for visual feedback
                                          }}
                                          onStatusChange={
                                            handleTypeStatusChange
                                          }
                                          typeId={typeData.id}
                                          onRemarksChange={
                                            handleTypeRemarksChange
                                          }
                                          currentRemarks={
                                            typeRemarks[typeData.id] || ""
                                          }
                                          disabled={
                                            checkedRows.length > 0 ||
                                            isActionLoading ||
                                            typeData.admin?.status !== 0
                                          }
                                        />
                                      ) : (
                                        <span
                                          className={`text-[14px] font-medium ${pmStatus === 1
                                            ? "text-[#57A566]"
                                            : pmStatus === 2
                                              ? "text-[#E74242]"
                                              : "text-gray-500"
                                            }`}
                                        >
                                          {getStatusText(pmStatus)}
                                        </span>
                                      )}
                                    </div>
                                  </td>

                                  {/* --- PM REMARKS COLUMN --- */}
                                  <td className="px-2 py-3 text-center text-[14px] text-[#000000] font-normal">
                                    {pmStatus === 0 &&
                                      isPM &&
                                      typeData.admin?.status === 0 &&
                                      typeData.status !== null ? (
                                      <div className="relative">
                                        <input
                                          type="text"
                                          placeholder="Enter remarks..."
                                          value={typeRemarks[typeData.id] || ""}
                                          onChange={(e) =>
                                            handleTypeRemarksChange(
                                              typeData.id,
                                              e.target.value,
                                            )
                                          }
                                          className="w-full px-0 py-1.5 text-xs bg-transparent focus:outline-none border-0 border-b border-gray-300 focus:border-blue-500 transition-colors"
                                        />
                                        <div className="absolute bottom-0 left-0 w-0 h-0.5 bg-blue-500 transition-all duration-300 group-focus-within:w-full"></div>
                                      </div>
                                    ) : (
                                      <span className="text-[#071C50] font-normal opacity-50">
                                        {typeData.pm?.remarks || "-"}
                                      </span>
                                    )}
                                  </td>

                                  {/* --- DH STATUS COLUMN --- */}
                                  <td className="px-2 py-3 text-center">
                                    <div className="flex justify-center items-center">
                                      {dhStatus === 0 &&
                                        isDH &&
                                        typeData.admin?.status === 0 &&
                                        pmStatus !== 0 ? (
                                        <SliderToggle
                                          value={
                                            typeStatuses[typeData.id] === 1
                                              ? true
                                              : typeStatuses[typeData.id] === 2
                                                ? false
                                                : null
                                          }
                                          onChange={(val) => { }}
                                          onStatusChange={
                                            handleTypeStatusChange
                                          }
                                          typeId={typeData.id}
                                          onRemarksChange={
                                            handleTypeRemarksChange
                                          }
                                          currentRemarks={
                                            typeRemarks[typeData.id] || ""
                                          }
                                          disabled={
                                            checkedRows.length > 0 ||
                                            isActionLoading ||
                                            typeData.admin?.status !== 0
                                          }
                                        />
                                      ) : (
                                        <span
                                          className={`text-[14px] font-medium ${dhStatus === 1
                                            ? "text-[#57A566]"
                                            : dhStatus === 2
                                              ? "text-[#E74242]"
                                              : "text-gray-500"
                                            }`}
                                        >
                                          {getStatusText(dhStatus)}
                                        </span>
                                      )}
                                    </div>
                                  </td>

                                  {/* --- DH REMARKS COLUMN --- */}
                                  <td className="px-2 py-3 text-center text-[14px] text-[#000000] font-normal">
                                    {isDH &&
                                      typeData.admin?.status === 0 &&
                                      pmStatus !== 0 ? (
                                      <div className="relative">
                                        <input
                                          type="text"
                                          placeholder="Enter remarks..."
                                          value={typeRemarks[typeData.id] || ""}
                                          onChange={(e) =>
                                            handleTypeRemarksChange(
                                              typeData.id,
                                              e.target.value,
                                            )
                                          }
                                          className="w-full px-0 py-1.5 text-xs bg-transparent focus:outline-none border-0 border-b border-gray-300 focus:border-blue-500 transition-colors"
                                        />
                                        <div className="absolute bottom-0 left-0 w-0 h-0.5 bg-blue-500 transition-all duration-300 group-focus-within:w-full"></div>
                                      </div>
                                    ) : (
                                      <span className="text-[#071C50] font-normal opacity-50">
                                        {typeData.ops?.remarks || "-"}
                                      </span>
                                    )}
                                  </td>

                                  <td className="px-2 py-3 text-center relative">
                                    <HistoryPopover
                                      history={buildHistory(
                                        typeData,
                                        workSiteProgressData?.data
                                          ?.approval_status || {
                                          0: "PENDING",
                                          1: "APPROVED",
                                          2: "REJECTED",
                                          3: "COMPLETED",
                                        },
                                      )}
                                    />
                                  </td>
                                </tr>
                              );
                            })
                          ) : (
                            <tr>
                              <td
                                colSpan={11}
                                className="text-center text-blue-light-8 opacity-60 text-sm py-6"
                              >
                                No work progress data available
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    );
                  })()}
                </div>
              )}
              {activeTab === "Reimbursement" && (
                <div className="mt-1">
                  <ReusableTable
                    columns={columns}
                    data={tableData}
                    className={styles.reimbursementTable}
                    onDataChange={setTableData}
                    isLoading={reburismentIsLoading}
                    renderExpandedRow={(row, rowIndex, onChange) => {
                      const isTravel =
                        row.expenseType?.toLowerCase() === "travel" ||
                        row.expenseType?.toLowerCase() === "travelling";

                      if (!isTravel) return null;

                      return (
                        <TravelExpandedView
                          row={row}
                          rowIndex={rowIndex}
                          onChange={onChange}
                          isPM={isPM}
                          isDH={isDH}
                        />
                      );
                    }}
                  />

                  <TableActions
                    show={isPM || isDH}
                    submitLabel="SUBMIT"
                    cancelLabel="CANCEL"
                    onSubmit={handleSubmit}
                    onCancel={handleCancel}
                    isSubmitting={approveMutation.isPending}
                    disableSubmit={!isDirty}
                  />
                </div>
              )}
            </div>
          </div>

          {checkedRows.length > 0 && (
            <div className="sticky bottom-0 z-30 bg-[#F3F3F3] p-2 -mb-2">
              <div className="flex justify-between items-center">
                <div className="flex gap-3">
                  <button
                    onClick={() => handleBatchAction(1)}
                    disabled={isActionLoading || shouldDisableButtons()}
                    className={`px-3 py-1 text-sm font-medium text-white border border-transparent rounded-md focus:outline-none focus:ring-offset-2 focus:ring-[#1763D0] transition-colors flex items-center justify-center min-w-[80px] ${isActionLoading || shouldDisableButtons()
                      ? "bg-gray-400 cursor-not-allowed opacity-50"
                      : "bg-[#57A566] hover:bg-[#48952A]"
                      }`}
                  >
                    {isActionLoading && actionType === "approve" ? (
                      <>
                        <Loader2 className="animate-spin" size={16} />
                        Approving...
                      </>
                    ) : (
                      `Approve (${checkedRows.length})`
                    )}
                  </button>
                  <button
                    onClick={() => handleBatchAction(2)}
                    disabled={isActionLoading || shouldDisableButtons()}
                    className={`px-4.5 py-1 text-sm font-medium text-white border border-transparent rounded-md focus:outline-none focus:ring-offset-2 focus:ring-[#1763D0] transition-colors flex items-center justify-center min-w-[80px] ${isActionLoading || shouldDisableButtons()
                      ? "bg-gray-400 cursor-not-allowed opacity-50"
                      : "bg-[#E74242] hover:bg-[#d63030]"
                      }`}
                  >
                    {isActionLoading && actionType === "reject" ? (
                      <>
                        <Loader2 className="animate-spin" size={16} />
                        Rejecting...
                      </>
                    ) : (
                      `Reject (${checkedRows.length})`
                    )}
                  </button>
                </div>
                <div className="text-sm text-gray-600">
                  {checkedRows.length} item(s) selected
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AttendanceDetail;
