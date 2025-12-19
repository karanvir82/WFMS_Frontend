"use client";
import React, { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import Lottie from "react-lottie-player";
import loadingSpinner from "@/assets/animations/Loading-Spinner.json";
import { useWorkSiteProgressByEmployeeAndDate } from "@/hooks/useAttendanceDetail";
import {
  useGeoTrackingByEmployeeAndDate,
  useWorkSitesByEmployeeAndDate,
  useWorkApprove,
} from "@/hooks/useAttendanceDetail";
// Add this import if not already there
import { WorkSiteActivityDetail } from "@/types/attendanceDetail";
// Update the import to include WorkType
import { WorkProgressItem, WorkType } from "@/types/attendanceDetail";

import { useSearchParams } from "next/navigation";
import GoogleMapComponent from "@/components/googleMap/GoogleMapComponent";
import { useAuthSession } from "@/hooks/useAuthSession";
import { admin, ops, pm } from "@/utils/constants";
import { toast } from "sonner";
import Breadcrumbs from "@/components/Breadcrumbs/Breadcrumb";
import {
  attendanceDetailHref,
  attendanceDetailLabel,
  AttendanceHref,
  attendanceLabel,
} from "@/utils/breadCrumbsConstant";

// Interfaces based on API response and existing structure
interface MaterialItem {
  id: number;
  materialName: string;
  unit: string;
  materialCode: string;
  consumedQuantity: string;
}
interface TypeActivity {
  id: number;
  type: string;
  activity: string;
}
interface SiteVisit {
  id: number;
  circle: string;

  project: string;
  siteId: string;

  startTime: string;
  endTime: string;

  // Add both types of lat/long
  latitude?: string;
  latitudeActual?: string;
  longitude?: string;
  longitudeActual?: string;
  visitNumber?: number;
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

import { useRef } from "react";

type Status = "pending" | "approved" | "rejected";

const SliderToggle = () => {
  const [status, setStatus] = useState<Status>("pending");
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState(0);

  const startX = useRef(0);

  /* ------------------ Sizes ------------------ */

  const WIDTH = 39;
  const HEIGHT = 18;
  const DOT = 15;

  const LEFT = 2;
  const CENTER = (WIDTH - DOT) / 2; // 12
  const RIGHT = WIDTH - DOT - 2; // 22

  /* ------------------ Drag Logic ------------------ */

  const startDrag = (x: number) => {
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

    if (dragOffset > 6) setStatus("approved");
    else if (dragOffset < -6) setStatus("rejected");
    else setStatus("pending");

    setDragOffset(0);
  };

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

  /* ------------------ Helpers ------------------ */

  const basePos =
    status === "approved" ? RIGHT : status === "rejected" ? LEFT : CENTER;

  const bg = isDragging
    ? dragOffset > 0
      ? "bg-[#57A566]"
      : dragOffset < 0
        ? "bg-[#FF4242]"
        : "bg-gray-300"
    : status === "approved"
      ? "bg-[#57A566]"
      : status === "rejected"
        ? "bg-[#FF4242]"
        : "bg-gray-300";

  const dotLeft = isDragging ? basePos + dragOffset : basePos;

  /* ------------------ Render ------------------ */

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

const StatusModal = ({
  isOpen,
  onClose,
  status,
  message,
}: {
  isOpen: boolean;
  onClose: () => void;
  status: "success" | "error";
  message: string;
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-80">
        <div className="text-center">
          <div
            className={`mx-auto flex items-center justify-center h-12 w-12 rounded-full ${
              status === "success" ? "bg-green-100" : "bg-red-100"
            }`}
          >
            {status === "success" ? (
              <svg
                className="h-6 w-6 text-green-600"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M5 13l4 4L19 7"
                />
              </svg>
            ) : (
              <svg
                className="h-6 w-6 text-red-600"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            )}
          </div>
          <h3 className="text-lg font-medium text-gray-900 mt-3">
            {status === "success" ? "Success!" : "Error!"}
          </h3>
          <p className="text-sm text-gray-500 mt-2">{message}</p>
          <div className="mt-4">
            <button
              onClick={onClose}
              className={`px-4 py-2 text-sm font-medium text-white rounded-md ${
                status === "success"
                  ? "bg-green-600 hover:bg-green-700"
                  : "bg-red-600 hover:bg-red-700"
              } focus:outline-none focus:ring-2 focus:ring-offset-2 ${
                status === "success"
                  ? "focus:ring-green-500"
                  : "focus:ring-red-500"
              }`}
            >
              OK
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const StatusDropdown = ({
  initialStatus,
  onChange,
  disabled,
}: {
  initialStatus: string;
  onChange?: (val: string) => void;
  disabled?: boolean;
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [status, setStatus] = useState(initialStatus);
  const dropdownRef = React.useRef<HTMLDivElement>(null);

  useEffect(() => {
    setStatus(initialStatus);
  }, [initialStatus]);

  // Close when clicking outside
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
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const options = ["Completed", "Pending", "WIP", "Access Issue"];

  const getColorClass = (val: string) => {
    const norm = val.toLowerCase();
    if (norm === "completed") return "border-[#4BAF47] text-[#4BAF47]";
    if (norm === "pending") return "border-[#E97D29] text-[#E97D29]";
    if (norm === "wip") return "border-blue-500 text-blue-500";
    return "border-gray-400 text-gray-500";
  };

  const handleSelect = (val: string) => {
    setStatus(val);
    setIsOpen(false);
    if (onChange) onChange(val);
  };

  return (
    <div className="relative inline-block text-left" ref={dropdownRef}>
      <button
        onClick={() => !disabled && setIsOpen(!isOpen)}
        disabled={disabled}
        className={`flex items-center justify-between w-[100px] px-2 pt-0.5 text-xs font-medium bg-white border rounded-full transition-colors ${getColorClass(
          status
        )} ${disabled ? "opacity-60 cursor-not-allowed" : ""}`}
      >
        <span>{status}</span>
        {!disabled && (
          <svg
            className={`w-3 h-3  transition-transform ${
              isOpen ? "rotate-180" : ""
            }`}
            fill="currentColor"
            viewBox="0 0 20 20"
          >
            <path
              fillRule="evenodd"
              d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
              clipRule="evenodd"
            />
          </svg>
        )}
      </button>

      {isOpen && !disabled && (
        <div className="absolute z-50 mt-1 w-[140px] bg-white rounded-lg shadow-[0_4px_20px_rgba(0,0,0,0.15)] overflow-hidden">
          <ul className="py-2 text-xs text-gray-700">
            {options.map((opt) => (
              <li key={opt}>
                <button
                  onClick={() => handleSelect(opt)}
                  className="flex items-center w-full px-4 py-2 hover:bg-gray-50 text-left"
                >
                  <span className="w-1.5 h-1.5 mr-2 bg-black rounded-full"></span>
                  {opt}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

const SmallToggle = ({
  value, // boolean: true = approved (green), false = rejected (red), null/undefined = neutral
  onChange, // function: called when toggle is clicked
  disabled, // boolean: whether toggle is interactive
}: {
  value: boolean | null | undefined;
  onChange: (val: boolean) => void;
  disabled?: boolean;
}) => {
  // Determine position and colors based on value
  const getStyles = () => {
    if (value === true) {
      // Approved - green, circle on right
      return {
        container: "bg-[#57A566] justify-end", // Green background, content aligned right
        dot: "translate-x-0", // No translation needed as container handles alignment
      };
    } else if (value === false) {
      // Rejected - red, circle on left
      return {
        container: "bg-[#FF4242] justify-start", // Red background, content aligned left
        dot: "translate-x-0", // No translation needed
      };
    } else {
      // Neutral/initial - gray, circle in middle
      return {
        container: "bg-gray-400 justify-center", // Gray background, content centered
        dot: "translate-x-0", // Centered via container
      };
    }
  };

  const styles = getStyles();

  const handleClick = () => {
    if (disabled) return;

    if (value === null || value === undefined) {
      // Initial state - default to approve when first clicked
      onChange(true);
    } else {
      // Toggle between approve/reject
      onChange(!value);
    }
  };

  return (
    <button
      onClick={handleClick}
      disabled={disabled}
      type="button"
      className={`relative inline-flex h-5 w-11 items-center rounded-full p-1 transition-all duration-300 focus:outline-none ${styles.container} ${
        disabled
          ? "opacity-50 cursor-not-allowed"
          : "cursor-pointer hover:opacity-90"
      }`}
    >
      {/* White circle */}
      <div
        className={`h-4 w-4 transform rounded-full bg-white shadow-md transition-all duration-300 ${styles.dot}`}
      />
    </button>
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
      d.toLocaleDateString("en-GB", { day: "2-digit", month: "short" }) +
      ", " +
      d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    );
  };

  return (
    <div className="relative inline-block" ref={popoverRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="p-1 text-[#0E3A7A] hover:bg-blue-50 rounded-full transition-colors"
      >
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <line x1="8" y1="6" x2="21" y2="6"></line>
          <line x1="8" y1="12" x2="21" y2="12"></line>
          <line x1="8" y1="18" x2="21" y2="18"></line>
          <line x1="3" y1="6" x2="3.01" y2="6"></line>
          <line x1="3" y1="12" x2="3.01" y2="12"></line>
          <line x1="3" y1="18" x2="3.01" y2="18"></line>
        </svg>
      </button>

      {isOpen && (
        <div className="absolute right-0 z-50 w-60 mt-2 origin-top-right bg-white rounded-lg shadow-[0_4px_20px_rgba(0,0,0,0.15)] border border-gray-100 p-2">
          <div className="flex justify-between items-center mb-2">
            <h3 className="font-normal text-[14px] text-gray-900">
              Edit History
            </h3>
          </div>

          <div className="relative">
            {/* Timeline container */}
            <div className="space-y-4">
              {history.map((item, idx) => (
                <div key={idx} className="flex">
                  {/* Timeline line and circle section */}
                  <div className="relative flex flex-col items-center mr-3">
                    {/* Circle */}
                    <div className="w-2.5 h-2.5 bg-white border-2 border-[#D9D9D9] rounded-full z-10"></div>

                    {/* Vertical line connecting to next circle (except last) */}
                    {idx < history.length - 1 && (
                      <div className="absolute left-[5px] top-[10px] h-full w-[1px] bg-[#D9D9D9] z-0"></div>
                    )}
                  </div>

                  {/* Content section */}
                  <div className="flex-1">
                    <div className="flex flex-wrap items-baseline gap-x-2">
                      <span className="font-normal text-black text-[12px]">
                        {item.role === "employee" ? "Field User" : item.role}
                      </span>
                      <span className="text-[11px] text-light font-light">
                        {formatDate(item.date)}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="font-normal text-black text-[12px]">
                        Added:
                      </span>
                      <span
                        className={`px-3 py-0.5 rounded text-center text-xs font-normal ${
                          item.status === "Completed" ||
                          item.status === "COMPLETED" ||
                          item.status === "Approved"
                            ? "bg-[#57A566] text-white"
                            : item.status === "Rejected"
                              ? "bg-[#E74242] text-white"
                              : "bg-[#D9A300] text-white"
                        }`}
                      >
                        {item.status}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const ApprovalDropdown = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [selected, setSelected] = useState("Present");
  const dropdownRef = React.useRef<HTMLDivElement>(null);

  const options = ["Present", "Absent", "Leave", "Week Off", "Holiday"];

  // Color logic
  const getStyles = (status: string) => {
    switch (status) {
      case "Present":
        return "bg-[#4BAF47] hover:bg-[#3d9139]"; // Green
      case "Absent":
        return "bg-[#E74242] hover:bg-[#d63030]"; // Red
      case "Leave":
        return "bg-[#FFA000] hover:bg-[#e69000]"; // Amber/Orange
      case "Week Off":
        return "bg-[#6c757d] hover:bg-[#5a6268]"; // Gray
      case "Holiday":
        return "bg-[#6f42c1] hover:bg-[#5a32a3]"; // Purple
      default:
        return "bg-[#4BAF47]";
    }
  };

  // Close dropdown when clicking outside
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
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="relative inline-block text-left" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center justify-between w-[90px] px-2 text-[12px] font-normal text-white rounded-lg transition-colors shadow-sm ${getStyles(selected)}`}
      >
        <span>{selected}</span>
        <svg
          className={`w-4 h-4 ml-2 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
          fill="currentColor"
          viewBox="0 0 20 20"
        >
          <path
            fillRule="evenodd"
            d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
            clipRule="evenodd"
          />
        </svg>
      </button>

      {isOpen && (
        <div className="absolute right-0 z-50 mt-1 w-[110px] bg-white rounded-lg shadow-lg border border-gray-100 py-1 overflow-hidden animate-in fade-in zoom-in-95 duration-100">
          {options.map((opt) => (
            <button
              key={opt}
              onClick={() => {
                setSelected(opt);
                setIsOpen(false);
              }}
              className="block w-full text-left px-2  text-[12px] text-gray-700 hover:bg-gray-50 hover:text-black transition-colors"
            >
              {opt}
            </button>
          ))}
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
  // Inside the AttendanceDetail component, add this state:
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [workProgress, setWorkProgress] = useState<WorkProgressItem[]>([]);

  const [materialList, setMaterialList] = useState<MaterialItem[]>([]);
  const [typeActivityList, setTypeActivityList] = useState<TypeActivity[]>([]);
  const [siteVisits, setSiteVisits] = useState<SiteVisit[]>([]);

  const [actionType, setActionType] = useState<"approve" | "reject" | null>(
    null
  );
  const [isActionLoading, setIsActionLoading] = useState(false);

  const isPM = userRole === pm || userRole === "PM";
  const isDH = userRole === ops || userRole === "OOPS" || userRole === "DH";
  const isHR = userRole === "hr" || userRole === "HR" || userRole === "Admin";

  const [checkedRows, setCheckedRows] = useState<number[]>([]);

  const [user, setUser] = useState<User>({
    name: "Admin",
    phone: "+91 67686-52551",
    designation: "Technical",
    reported_to: {
      name: "Raghav Menon",
      avatar: "/api/placeholder/22/21",
    },
    avatar_initials: "UK",
    circle: "Circle-HP",
  });

  const formatDateForAPI = (dateString: string | null) => {
    if (!dateString) {
      // If no date provided, use today's date
      return new Date().toISOString().split("T")[0];
    }

    // Try to parse the date string
    let date: Date;

    // First, try parsing as ISO format (YYYY-MM-DD)
    if (/^\d{4}-\d{2}-\d{2}$/.test(dateString)) {
      date = new Date(dateString);
    }
    // Try parsing as DD/MM/YYYY or DD-MM-YYYY
    else if (dateString.includes("/") || dateString.includes("-")) {
      const parts = dateString.split(/[\/\-]/);
      if (parts.length === 3) {
        const day = parts[0].padStart(2, "0");
        const month = parts[1].padStart(2, "0");
        const year = parts[2];

        // If year is 2 digits, assume 20XX
        const fullYear = year.length === 2 ? `20${year}` : year;

        date = new Date(`${fullYear}-${month}-${day}`);
      } else {
        // Fallback to current date if parsing fails
        return new Date().toISOString().split("T")[0];
      }
    } else {
      // Fallback to current date if format is unrecognized
      return new Date().toISOString().split("T")[0];
    }

    // Check if date is valid
    if (isNaN(date.getTime())) {
      console.warn("Invalid date provided, using current date");
      return new Date().toISOString().split("T")[0];
    }

    return date.toISOString().split("T")[0];
  };

  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<
    "material" | "type" | "reburisment" | "wwc" | "billing"
  >("type");
  const formattedDate = formatDateForAPI(selectedDate);

  const {
    data: apiData,
    isError,
    error,
  } = useWorkSitesByEmployeeAndDate(employeeId, formattedDate);
  const { data: geoData } = useGeoTrackingByEmployeeAndDate(
    employeeId,
    formattedDate
  );

  const geoTrackingCoords =
    geoData?.data?.map((item) => ({
      lat: item.latitude,
      lng: item.longitude,
    })) ?? [];

  // Derived data
  const users = apiData?.data?.employee;
  const workSites = apiData?.data?.work_sites ?? [];

  const calculateHours = (start: string | null, end: string | null) => {
    if (!start || !end) return "-";

    const startDate = new Date(start);
    const endDate = new Date(end);

    if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) return "-";

    const diffMs = endDate.getTime() - startDate.getTime();
    if (diffMs < 0) return "-";

    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffMinutes = Math.floor((diffMs / (1000 * 60)) % 60);

    return `${String(diffHours).padStart(2, "0")}:${String(diffMinutes).padStart(2, "0")} Hours`;
  };

  function getInitials(name?: string): string {
    if (!name) return "";

    // Remove extra spaces and split by space
    const parts = name.trim().split(/\s+/);

    if (parts.length === 1) {
      return parts[0].charAt(0).toUpperCase();
    }

    // Take first letter of first & last word
    return (
      parts[0].charAt(0).toUpperCase() +
      parts[parts.length - 1].charAt(0).toUpperCase()
    );
  }

  const formatTimeOnly = (dateString: string | null) => {
    if (!dateString) return "-";
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return "-";

    return date.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  };
  const [selectedId, setSelectedId] = useState<number | null>(null);
  useEffect(() => {
    if (workSites && workSites.length > 0 && !selectedId) {
      setSelectedId(workSites[0].id);
    }
  }, [workSites, selectedId]);

  const { data: workSiteProgressData } = useWorkSiteProgressByEmployeeAndDate(
    selectedId ?? workSites[0]?.id,
    employeeId,
    formattedDate
  );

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

  const selectedSite = workSites.find((site) => site.id === selectedId);

  const timeSummary = selectedSite
    ? {
        site: selectedSite?.site?.site_id || "-",
        distance: 105,
        signInTime: formatTimeOnly(selectedSite?.start_time),
        signOutTime: formatTimeOnly(selectedSite?.end_time),
        totalWorkingHours: calculateHours(
          selectedSite?.start_time,
          selectedSite?.end_time
        ),
        project: selectedSite?.project?.name || "-",
        circle: selectedSite?.circle?.name || "-",
        visitNumber: workSites.findIndex((w) => w.id === selectedId),

        status: "completed",
      }
    : null;

  const [remark, setRemark] = useState(""); // Controlled input for remarks
  const [statusText, setStatusText] = useState(""); // For UI feedback (e.g., "Approved", "Rejected")

  const { mutate: approveWork, isPending } = useWorkApprove({
    onSuccess: (res) => {
      setIsActionLoading(false);
      const isApproved = res?.data?.status === 1;

      toast.success(
        isApproved
          ? "Work has been approved successfully!"
          : "Work has been rejected successfully!"
      );
      setStatusText(isApproved ? "Approved" : "Rejected");
      console.log("API Response:", res);
    },
    onError: (err) => {
      setIsActionLoading(false);

      toast.error(err.message || "Failed to process the request.");
      setStatusText("Failed");
    },
  });

  const handleApprove = () => {
    if (!selectedId || !employeeId) {
      toast.error(" Missing work site or employee ID.");
      return;
    }

    setIsActionLoading(true);
    setActionType("approve");

    approveWork({
      work_site_id: selectedId,
      employee_id: employeeId,
      status: 1, // Approved
      remarks: remark || "Approved by DH",
    });
  };

  const handleReject = () => {
    if (!selectedId || !employeeId) {
      toast.error(" Missing work site or employee ID.");
      return;
    }

    setIsActionLoading(true);
    setActionType("reject");

    approveWork({
      work_site_id: selectedId,
      employee_id: employeeId,
      status: 0, // Rejected
      remarks: remark || "Rejected by DH",
    });
  };
  const displaySites = workSites.length > 0 ? workSites : siteVisits;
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

  // Determine if buttons should be disabled based on role and approval status
  const shouldDisableButtons = () => {
    // If user is PM and already approved by PM, disable buttons
    if ((userRole === pm || userRole === admin) && isApprovedByPM) {
      return true;
    }

    // If user is Ops and already approved by Ops, disable buttons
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
    router.push("/admin/site/SiteUploadWizard");
    console.log("Import clicked");
    setIsMenuOpen(false);
  };

  const handleExport = () => {
    console.log("Export clicked");
    setIsMenuOpen(false);
  };

  if (sessionStatus === "loading" || isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Loader />{" "}
      </div>
    );
  }

  if (sessionStatus !== "authenticated") {
    return (
      <div className="flex items-center justify-center h-screen">
        Please log in.
      </div>
    );
  }
  // Add these console logs after the hooks
  console.log("API Data for work sites:", apiData);
  console.log("workSites from API:", workSites);
  console.log("Selected ID:", selectedId);
  console.log("Employee ID:", employeeId);
  console.log("Formatted Date:", formattedDate);
  console.log("Work Site Progress Data:", workSiteProgressData);

  return (
    <div className="container  bg-white dark:bg-gray-900 ">
      <div className="flex justify-between items-center mb-1 mt-[-10px]">
        <div className="flex items-center space-x-2">
          <button className="flex items-center text-xl 2xl:text2xl font-medium bg-transparent border-none outline-none appearance-none cursor-pointer text-black">
            <span>Attendance Record</span>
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
      <div className="border border-[#E5EDF9] rounded-[8px] mb-1 ">
        <div className="flex justify-between px-2">
          <div className="flex flex-col py-2">
            <div className="flex items-start gap-3">
              <div className="w-14 h-14 bg-[rgba(100,121,171,0.19)]  rounded-full flex items-center justify-center text-xl font-semibold text-[rgba(7, 28, 80, 0.44)] ">
                {getInitials(users?.name) || "AU"}
              </div>
              <div>
                <h4 className="text-[18px] font-semibold text-[#000000] mb-1 mt-1">
                  {users?.name || "Unknown User"}
                </h4>
                <p className="text-[14px] mt-1 leading-[100%] tracking-[0] text-black/50 font-normal">
                  {users?.designation || "technician"}
                </p>
                <p className="text-[#000000]/50 mt-1 text-[14px] leading-[100%] tracking-[0] ">
                  {users?.phone || "+91 6767676767"}
                </p>
              </div>
            </div>
            <div className="flex gap-1 mt-3 pr-[1px]">
              <span className="text-[14px] leading-[100%] tracking-[0] text-[#071c50] font-normal opacity-50">
                Reported to:
              </span>
              <div className="flex items-center gap-1 bg-[#EDEDED] rounded-full h-5  text-[11.68px] ">
                <div className="w-4.5 h-4.5 bg-gray-300 rounded-full overflow-hidden">
                  <img
                    src={user.reported_to.avatar || ""}
                    alt="Profile"
                    className="w-full h-full object-cover"
                  />
                </div>
                <span className="text-[11.68px] font-semibold pr-1">
                  {users?.reporting_manager?.name || "unknown user"}
                </span>
              </div>
              <div className="text-[#7d9be7] leading-[100%]  tracking-[0] font-semibold text-[14px] ml-1">
                {users?.circle?.name ? users.circle.name : "Circle - HP"}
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
                    <svg
                      width="15"
                      height="15"
                      viewBox="0 0 20 19"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                      className="fill-current  text-[#0E3A7A] dark:text-gray-200"
                    >
                      <g clip-path="url(#clip0_2658_5918)">
                        <path
                          fill-rule="evenodd"
                          clip-rule="evenodd"
                          d="M14.8018 8.99286C15.756 8.99286 16.6889 9.27583 17.4823 9.80599C18.2757 10.3361 18.8942 11.0897 19.2593 11.9713C19.6245 12.8529 19.7201 13.823 19.5339 14.759C19.3477 15.6949 18.8882 16.5546 18.2134 17.2294C17.5387 17.9041 16.679 18.3636 15.743 18.5498C14.8071 18.736 13.837 18.6404 12.9554 18.2753C12.0738 17.9101 11.3202 17.2917 10.7901 16.4982C10.2599 15.7048 9.97694 14.772 9.97694 13.8177C9.97694 12.5381 10.4853 11.3109 11.3901 10.406C12.2949 9.50119 13.5221 8.99286 14.8018 8.99286ZM11.3777 0.631897C11.3777 0.284821 11.7201 0 12.1559 0C12.5917 0 12.9341 0.283264 12.9341 0.631897V3.39761C12.9341 3.74469 12.5917 4.02951 12.1559 4.02951C11.7201 4.02951 11.3777 3.74625 11.3777 3.39761V0.631897ZM2.59962 8.95084C2.55449 8.95084 2.51558 8.7594 2.51558 8.52283C2.51558 8.28626 2.54982 8.09793 2.59962 8.09793H4.70231C4.74589 8.09793 4.7848 8.28937 4.7848 8.52283C4.7848 8.75629 4.75056 8.95084 4.70231 8.95084H2.59962ZM5.9521 8.95084C5.90852 8.95084 5.86961 8.7594 5.86961 8.52283C5.86961 8.28626 5.90385 8.09326 5.94743 8.09326H8.05635C8.09993 8.09326 8.13884 8.2847 8.13884 8.51816C8.13884 8.75162 8.1046 8.94617 8.05635 8.94617L5.9521 8.95084ZM9.30614 8.95084C9.26256 8.95084 9.22365 8.7594 9.22365 8.52283C9.22365 8.28626 9.25789 8.09793 9.30614 8.09793H11.4104C11.454 8.09793 11.4929 8.28781 11.4929 8.52127C11.2825 8.65268 11.0798 8.7961 10.8859 8.95084H9.30614ZM2.60429 11.3975C2.56071 11.3975 2.52025 11.2061 2.52025 10.9695C2.52025 10.7329 2.55449 10.543 2.60429 10.543H4.70231C4.74589 10.543 4.7848 10.7345 4.7848 10.9695C4.7848 11.2045 4.75056 11.3975 4.70231 11.3975H2.60429ZM5.95677 11.3975C5.91319 11.3975 5.87428 11.2061 5.87428 10.9695C5.87428 10.7329 5.90852 10.543 5.95677 10.543H8.06102C8.1046 10.543 8.14351 10.7345 8.14351 10.9695C8.14351 11.2045 8.10927 11.3975 8.06102 11.3975H5.95677ZM2.60896 13.8519C2.56538 13.8519 2.52491 13.6605 2.52491 13.4255C2.52491 13.1905 2.56071 12.9975 2.60896 12.9975H4.71165C4.75523 12.9975 4.79414 13.1889 4.79414 13.4255C4.79414 13.6621 4.7599 13.8519 4.71165 13.8519H2.60896ZM5.96144 13.8519C5.91786 13.8519 5.87895 13.6605 5.87895 13.4255C5.87895 13.1905 5.91319 12.9975 5.96144 12.9975H8.06569C8.10927 12.9975 8.14818 13.1889 8.14818 13.4255C8.14818 13.6621 8.11393 13.8519 8.06569 13.8519H5.96144ZM4.44706 0.631897C4.44706 0.284821 4.78947 0 5.21748 0C5.64549 0 5.9879 0.283264 5.9879 0.631897V3.39761C5.9879 3.74469 5.64393 4.02951 5.21748 4.02951C4.79103 4.02951 4.44706 3.74625 4.44706 3.39761V0.631897ZM1.34828 6.04504H16.0313V2.86221C16.0309 2.75914 15.9898 2.66041 15.9169 2.58753C15.844 2.51465 15.7453 2.47352 15.6422 2.47311H14.2415C14.1832 2.47663 14.1248 2.46819 14.0699 2.44831C14.015 2.42843 13.9648 2.39754 13.9223 2.35752C13.8798 2.3175 13.8459 2.26921 13.8228 2.21562C13.7996 2.16203 13.7877 2.10426 13.7877 2.04588C13.7877 1.9875 13.7996 1.92974 13.8228 1.87615C13.8459 1.82256 13.8798 1.77427 13.9223 1.73425C13.9648 1.69423 14.015 1.66333 14.0699 1.64345C14.1248 1.62357 14.1832 1.61513 14.2415 1.61865H15.6422C15.9725 1.61865 16.2892 1.74983 16.5227 1.98334C16.7562 2.21684 16.8873 2.53354 16.8873 2.86377V7.91739C16.6042 7.81989 16.3145 7.7424 16.0204 7.68549V6.89639H1.34828V15.1453C1.35126 15.2446 1.39253 15.3388 1.46345 15.4083C1.49992 15.4462 1.54367 15.4764 1.59208 15.497C1.64049 15.5176 1.69255 15.5282 1.74516 15.5282H8.7147C8.79305 15.8232 8.89346 16.112 9.01509 16.392H1.74516C1.41582 16.3926 1.09963 16.2628 0.865796 16.0309C0.748709 15.9156 0.655996 15.7779 0.593165 15.626C0.530333 15.4741 0.498666 15.3112 0.500043 15.1469V2.86533C0.500043 2.5351 0.631225 2.2184 0.864729 1.9849C1.09823 1.75139 1.41493 1.62021 1.74516 1.62021H3.24864C3.35749 1.62678 3.45973 1.67466 3.53448 1.75405C3.60923 1.83345 3.65085 1.93839 3.65085 2.04744C3.65085 2.15649 3.60923 2.26143 3.53448 2.34083C3.45973 2.42022 3.35749 2.4681 3.24864 2.47467H1.74516C1.69424 2.47444 1.64379 2.48437 1.59675 2.50388C1.54972 2.52339 1.50704 2.55209 1.47123 2.58829C1.39888 2.66178 1.35811 2.76064 1.35762 2.86377V6.0466H1.34828V6.04504ZM7.22212 2.46533C7.16385 2.46885 7.10547 2.46041 7.05058 2.44053C6.99569 2.42065 6.94544 2.38975 6.90294 2.34974C6.86043 2.30972 6.82656 2.26143 6.80341 2.20784C6.78026 2.15424 6.76831 2.09648 6.76831 2.0381C6.76831 1.97972 6.78026 1.92196 6.80341 1.86837C6.82656 1.81477 6.86043 1.76648 6.90294 1.72647C6.94544 1.68645 6.99569 1.65555 7.05058 1.63567C7.10547 1.61579 7.16385 1.60735 7.22212 1.61087H10.0859C10.1442 1.60735 10.2025 1.61579 10.2574 1.63567C10.3123 1.65555 10.3626 1.68645 10.4051 1.72647C10.4476 1.76648 10.4814 1.81477 10.5046 1.86837C10.5278 1.92196 10.5397 1.97972 10.5397 2.0381C10.5397 2.09648 10.5278 2.15424 10.5046 2.20784C10.4814 2.26143 10.4476 2.30972 10.4051 2.34974C10.3626 2.38975 10.3123 2.42065 10.2574 2.44053C10.2025 2.46041 10.1442 2.46885 10.0859 2.46533H7.22212ZM13.3528 12.9959L14.2601 13.8597L16.1418 11.9531C16.2975 11.7975 16.394 11.6699 16.5854 11.866L17.208 12.501C17.4103 12.7018 17.3994 12.8123 17.208 13.0068L14.6134 15.564C14.2103 15.9593 14.2804 15.9842 13.8695 15.578L12.3131 14.0216C12.2929 14.0035 12.277 13.9811 12.2666 13.9561C12.2562 13.9311 12.2516 13.904 12.2531 13.877C12.2546 13.8499 12.2622 13.8235 12.2752 13.7998C12.2883 13.7761 12.3066 13.7556 12.3287 13.7399L13.0477 12.9959C13.1551 12.8823 13.2423 12.8885 13.359 12.9959H13.3528Z"
                        />
                      </g>
                      <defs>
                        <clipPath id="clip0_2658_5918">
                          <rect
                            width="19.125"
                            height="18.6378"
                            fill="white"
                            transform="translate(0.5)"
                          />
                        </clipPath>
                      </defs>
                    </svg>{" "}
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
                    <svg
                      width="13.6"
                      height="14.2"
                      viewBox="0 0 20 20"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        d="M12.0114 7.17468C11.7765 6.94095 11.3966 6.9419 11.1628 7.17679C10.9292 7.4117 10.9301 7.79159 11.165 8.02532L12.0114 7.17468ZM13.577 10.4254C13.8119 10.659 14.1918 10.6581 14.4256 10.4232C14.6592 10.1883 14.6583 9.8084 14.4234 9.57464L13.577 10.4254ZM14.4234 10.4254C14.6583 10.1916 14.6592 9.81168 14.4256 9.5768C14.1918 9.34192 13.8119 9.34096 13.577 9.57464L14.4234 10.4254ZM11.165 11.9746C10.9301 12.2084 10.9292 12.5883 11.1628 12.8232C11.3966 13.0581 11.7765 13.059 12.0114 12.8254L11.165 11.9746ZM14.0002 10.6C14.3316 10.6 14.6002 10.3314 14.6002 10C14.6002 9.66864 14.3316 9.4 14.0002 9.4V10.6ZM2.8002 9.4C2.46883 9.4 2.2002 9.66864 2.2002 10C2.2002 10.3314 2.46883 10.6 2.8002 10.6V9.4ZM11.165 8.02532L13.577 10.4254L14.4234 9.57464L12.0114 7.17468L11.165 8.02532ZM13.577 9.57464L11.165 11.9746L12.0114 12.8254L14.4234 10.4254L13.577 9.57464ZM14.0002 9.4H2.8002V10.6H14.0002V9.4Z"
                        fill="#0E3A7A"
                      />
                      <path
                        d="M7.6001 12.3999C7.6001 14.1672 9.03282 15.5999 10.8001 15.5999H14.0001C15.7674 15.5999 17.2001 14.1672 17.2001 12.3999V7.5999C17.2001 5.83259 15.7674 4.3999 14.0001 4.3999H10.8001C9.03282 4.3999 7.6001 5.83259 7.6001 7.5999"
                        stroke="#0E3A7A"
                        stroke-width="1.2"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                      />
                      <path
                        d="M12.0114 7.17468C11.7765 6.94095 11.3966 6.9419 11.1628 7.17679C10.9292 7.4117 10.9301 7.79159 11.165 8.02532L12.0114 7.17468ZM13.577 10.4254C13.8119 10.659 14.1918 10.6581 14.4256 10.4232C14.6592 10.1883 14.6583 9.8084 14.4234 9.57464L13.577 10.4254ZM14.4234 10.4254C14.6583 10.1916 14.6592 9.81168 14.4256 9.5768C14.1918 9.34192 13.8119 9.34096 13.577 9.57464L14.4234 10.4254ZM11.165 11.9746C10.9301 12.2084 10.9292 12.5883 11.1628 12.8232C11.3966 13.0581 11.7765 13.059 12.0114 12.8254L11.165 11.9746ZM14.0002 10.6C14.3316 10.6 14.6002 10.3314 14.6002 10C14.6002 9.66864 14.3316 9.4 14.0002 9.4V10.6ZM2.8002 9.4C2.46883 9.4 2.2002 9.66864 2.2002 10C2.2002 10.3314 2.46883 10.6 2.8002 10.6V9.4ZM11.165 8.02532L13.577 10.4254L14.4234 9.57464L12.0114 7.17468L11.165 8.02532ZM13.577 9.57464L11.165 11.9746L12.0114 12.8254L14.4234 10.4254L13.577 9.57464ZM14.0002 9.4H2.8002V10.6H14.0002V9.4Z"
                        fill="#0E3A7A"
                      />
                      <path
                        d="M7.6001 12.3999C7.6001 14.1672 9.03282 15.5999 10.8001 15.5999H14.0001C15.7674 15.5999 17.2001 14.1672 17.2001 12.3999V7.5999C17.2001 5.83259 15.7674 4.3999 14.0001 4.3999H10.8001C9.03282 4.3999 7.6001 5.83259 7.6001 7.5999"
                        stroke="#0E3A7A"
                        stroke-width="1.2"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                      />
                    </svg>
                  </div>
                  <div>
                    {" "}
                    {users?.signin_time
                      ? formatTimeOnly(users?.signin_time)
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
                    <svg
                      width="13.6"
                      height="14.2"
                      viewBox="0 0 20 20"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        d="M7.98861 7.17468C8.22348 6.94095 8.6034 6.9419 8.83716 7.17679C9.07084 7.4117 9.06989 7.79159 8.835 8.02532L7.98861 7.17468ZM6.42301 10.4254C6.18812 10.659 5.80821 10.6581 5.57445 10.4232C5.34076 10.1883 5.34173 9.8084 5.57661 9.57464L6.42301 10.4254ZM5.57661 10.4254C5.34173 10.1916 5.34076 9.81168 5.57445 9.5768C5.80821 9.34192 6.18812 9.34096 6.42301 9.57464L5.57661 10.4254ZM8.835 11.9746C9.06989 12.2084 9.07084 12.5883 8.83716 12.8232C8.6034 13.0581 8.22348 13.059 7.98861 12.8254L8.835 11.9746ZM5.99981 10.6C5.66845 10.6 5.39981 10.3314 5.39981 10C5.39981 9.66864 5.66845 9.4 5.99981 9.4V10.6ZM17.1998 9.4C17.5312 9.4 17.7998 9.66864 17.7998 10C17.7998 10.3314 17.5312 10.6 17.1998 10.6V9.4ZM8.835 8.02532L6.42301 10.4254L5.57661 9.57464L7.98861 7.17468L8.835 8.02532ZM6.42301 9.57464L8.835 11.9746L7.98861 12.8254L5.57661 10.4254L6.42301 9.57464ZM5.99981 9.4H17.1998V10.6H5.99981V9.4Z"
                        fill="#0E3A7A"
                      />
                      <path
                        d="M12.3999 12.3999C12.3999 14.1672 10.9672 15.5999 9.1999 15.5999H5.9999C4.23262 15.5999 2.7999 14.1672 2.7999 12.3999V7.5999C2.7999 5.83259 4.23262 4.3999 5.9999 4.3999H9.1999C10.9672 4.3999 12.3999 5.83259 12.3999 7.5999"
                        stroke="#0E3A7A"
                        stroke-width="1.2"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                      />
                      <path
                        d="M7.98861 7.17468C8.22348 6.94095 8.6034 6.9419 8.83716 7.17679C9.07084 7.4117 9.06989 7.79159 8.835 8.02532L7.98861 7.17468ZM6.42301 10.4254C6.18812 10.659 5.80821 10.6581 5.57445 10.4232C5.34076 10.1883 5.34173 9.8084 5.57661 9.57464L6.42301 10.4254ZM5.57661 10.4254C5.34173 10.1916 5.34076 9.81168 5.57445 9.5768C5.80821 9.34192 6.18812 9.34096 6.42301 9.57464L5.57661 10.4254ZM8.835 11.9746C9.06989 12.2084 9.07084 12.5883 8.83716 12.8232C8.6034 13.0581 8.22348 13.059 7.98861 12.8254L8.835 11.9746ZM5.99981 10.6C5.66845 10.6 5.39981 10.3314 5.39981 10C5.39981 9.66864 5.66845 9.4 5.99981 9.4V10.6ZM17.1998 9.4C17.5312 9.4 17.7998 9.66864 17.7998 10C17.7998 10.3314 17.5312 10.6 17.1998 10.6V9.4ZM8.835 8.02532L6.42301 10.4254L5.57661 9.57464L7.98861 7.17468L8.835 8.02532ZM6.42301 9.57464L8.835 11.9746L7.98861 12.8254L5.57661 10.4254L6.42301 9.57464ZM5.99981 9.4H17.1998V10.6H5.99981V9.4Z"
                        fill="#0E3A7A"
                      />
                      <path
                        d="M12.3999 12.3999C12.3999 14.1672 10.9672 15.5999 9.1999 15.5999H5.9999C4.23262 15.5999 2.7999 14.1672 2.7999 12.3999V7.5999C2.7999 5.83259 4.23262 4.3999 5.9999 4.3999H9.1999C10.9672 4.3999 12.3999 5.83259 12.3999 7.5999"
                        stroke="#0E3A7A"
                        stroke-width="1.2"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                      />
                    </svg>
                  </div>
                  <div>
                    {" "}
                    {users?.signout_time
                      ? formatTimeOnly(users?.signout_time)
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
      <div className="  px-2 py-3 border border-[#E5EDF9] rounded-[8px]  bg-white mb-1  ">
        <h3 className="text-md font-semibold text-[#071C50] mb-1  mx-2 w-[180px] ">
          <div
            className="relative 
      after:content-['']
      after:absolute after:left-0 after:-bottom-0.5
      after:w-1/4 after:h-[1px]
      after:bg-[#F77E16]"
          >
            {" "}
            Sites Visit Today
          </div>
        </h3>
        <div className="flex gap-3 ">
          <div className="flex-1 mt-1">
            {workSites.map((visit, index) => (
              <div
                key={visit.id}
                onClick={() => setSelectedId(visit.id)}
                className={`mb-3 py-3 hover:bg-[#F5F5F5] bg-white shadow-[0px_4px_4px_0px_#5A5A5A40] px-2 mx-1 rounded-[8px] cursor-pointer transition-all duration-200 border border-[#E5EDF9]
           `}
              >
                <div className="flex items-center gap-3 mb-1">
                  <span className=" text-black px-2 py-1 border bg-white rounded-full text-xs font-medium w-6 h-6 flex items-center justify-center">
                    {index + 1}
                  </span>
                  <span className="text-[#F77E16] font-medium text-[15.71px]">
                    {visit?.site?.site_id}
                  </span>
                </div>

                <div className="flex justify-between text-[13.75px] text-black">
                  <div className="ml-9">
                    <div className=" text-[13.75px] font-normal">Project</div>
                    <div className="font-light text-[13.75px]">
                      {visit?.project?.name || ""}
                    </div>
                  </div>

                  <div>
                    <div className=" text-[13.75px] font-normal">Visit No</div>
                    <div className="font-light text-[13.75px]">
                      {visit?.visit_number}
                    </div>
                  </div>

                  <div>
                    <div className=" text-[13.75px] font-normal">
                      Start Time
                    </div>
                    <div className="font-light text-[13.75px]">
                      {formatTimeOnly(visit?.start_time)}
                    </div>
                  </div>
                  <div>
                    <div className=" text-[13.75px] font-normal">End Time</div>
                    <div className="font-light text-[13.75px]">
                      {formatTimeOnly(visit?.end_time)}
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
            ))}
          </div>

          <div className="w-96  ">
            <div className="text-black font-medium text-[15.71px] flex justify-between -mt-7 mb-2">
              <div
                className="relative 
      after:content-['']
      after:absolute after:left-0 after:-bottom-0.5
      after:w-1/2 after:h-[1px]
      after:bg-[#F77E16]"
              >
                Trip Km : 105
              </div>

              <div className="text-[14px] font-normal">Total Hours : 8:00</div>
            </div>

            <div className="mt-1">
              <GoogleMapComponent
                coords={geoTrackingCoords}
                zoom={14}
                className="h-[220px] border border-[#E5EDF9]"
              />
            </div>
          </div>
        </div>
      </div>
      <div className="border border-[#E5EDF9] rounded-[8px] px-2 py-3">
        {/* Tabs */}
        <div className="flex space-x-6 justify-between">
          <div className="flex space-x-6 ">
            <button
              onClick={() => setActiveTab("type")}
              className={`relative pb-1 text-[15.71px] font-normal transition-colors ${
                activeTab === "type"
                  ? "text-black font-normal after:absolute after:bottom-[1px] after:left-0 after:w-full after:h-[1px] after:bg-[#F77E16]"
                  : "text-gray-500 hover:text-black"
              }`}
            >
              Type/Activity
            </button>
            <button
              onClick={() => setActiveTab("material")}
              className={`relative pb-1 text-[15.71px] font-regular transition-colors ${
                activeTab === "material"
                  ? "text-black font-normal after:absolute after:bottom-[1px] after:left-0 after:w-full after:h-[1px] after:bg-[#F77E16]"
                  : "text-gray-500 hover:text-black"
              }`}
            >
              Material List
            </button>
            <button
              onClick={() => setActiveTab("reburisment")}
              className={`relative pb-1 text-[15.71px] font-regular transition-colors ${
                activeTab === "reburisment"
                  ? "text-black font-normal after:absolute after:bottom-[1px] after:left-0 after:w-full after:h-[1px] after:bg-[#F77E16]"
                  : "text-gray-500 hover:text-black"
              }`}
            >
              Reburisment
            </button>
            <button
              onClick={() => setActiveTab("wwc")}
              className={`relative pb-1 text-[15.71px] font-regular transition-colors ${
                activeTab === "wwc"
                  ? "text-black font-normal after:absolute after:bottom-[1px] after:left-0 after:w-full after:h-[1px] after:bg-[#F77E16]"
                  : "text-gray-500 hover:text-black"
              }`}
            >
              WWC Status
            </button>
            <button
              onClick={() => setActiveTab("billing")}
              className={`relative pb-1 text-[15.71px] font-regular transition-colors ${
                activeTab === "billing"
                  ? "text-black font-normal after:absolute after:bottom-[1px] after:left-0 after:w-full after:h-[1px] after:bg-[#F77E16]"
                  : "text-gray-500 hover:text-black"
              }`}
            >
              Billing Status
            </button>
          </div>
          {/* {isPM || isDH ? (
            <div className="flex gap-3 mx-2">
              <button
                onClick={handleApprove}
                disabled={isActionLoading || shouldDisableButtons()}
                className={`px-3 py-1 text-sm font-medium text-white border border-transparent rounded-md focus:outline-none focus:ring-offset-2 focus:ring-[#1763D0] transition-colors flex items-center justify-center min-w-[80px] ${
                  isActionLoading || shouldDisableButtons()
                    ? "bg-gray-400 cursor-not-allowed opacity-50"
                    : "bg-[#57A566] hover:bg-[#1763D0]"
                }`}
              >
                {isActionLoading && actionType === "approve" ? (
                  <>
                    <svg
                      className="animate-spin -ml-1 mr-2 h-4 w-4 text-white"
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
                    Approving...
                  </>
                ) : (
                  "Approve"
                )}
              </button>
              <button
                onClick={handleReject}
                disabled={isActionLoading || shouldDisableButtons()}
                className={`px-4.5 py-1 text-sm font-medium text-white border border-transparent rounded-md focus:outline-none focus:ring-offset-2 focus:ring-[#1763D0] transition-colors flex items-center justify-center min-w-[80px] ${
                  isActionLoading || shouldDisableButtons()
                    ? "bg-gray-400 cursor-not-allowed opacity-50"
                    : "bg-[#E74242] hover:bg-[#1763D0]"
                }`}
              >
                {isActionLoading && actionType === "reject" ? (
                  <>
                    <svg
                      className="animate-spin -ml-1 mr-2 h-4 w-4 text-white"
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
                    Rejecting...
                  </>
                ) : (
                  "Reject"
                )}
              </button>
            </div>
          ) : null} */}
        </div>

        {/* Description */}
        <p className="text-sm text-black mb-2 mx-1 mt-2">
          Description from the employee or user regarding the material use will
          mention in this place.
        </p>

        {/* Conditional Rendering */}
        {activeTab === "material" ? (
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
        ) : (
          <div>
            {/* Select All/Row Checkbox Logic */}
            {(() => {
              // --- Checkbox State ---

              const workProgress =
                workSiteProgressData?.data?.work_progress || [];
              const allIds = workProgress.map((item) => item.type.id);
              const allChecked =
                allIds.length > 0 && checkedRows.length === allIds.length;

              // --- Handlers ---
              const handleHeaderCheck = (
                e: React.ChangeEvent<HTMLInputElement>
              ) => {
                if (e.target.checked) {
                  setCheckedRows(allIds);
                } else {
                  setCheckedRows([]);
                }
              };

              const handleRowCheck =
                (id: number) => (e: React.ChangeEvent<HTMLInputElement>) => {
                  if (e.target.checked) {
                    setCheckedRows((prev) => [...prev, id]);
                  } else {
                    setCheckedRows((prev) =>
                      prev.filter((rowId) => rowId !== id)
                    );
                  }
                };

              // --- Table Render ---
              // In the Type/Activity table section, replace the entire return statement with:

              return (
                <table className="w-full [&>thead>tr>th]:py-2 [&>tbody>tr>td]:py-2 mx-1 border border-[#E5EDF9] ">
                  <thead className=" border-b border-[#E5EDF9]">
                    <tr>
                      <th className="px-2 text-center text-[15.71px] font-semiBold text-[#071C50] ">
                        <input
                          type="checkbox"
                          checked={allChecked}
                          onChange={handleHeaderCheck}
                          aria-label="Select all rows"
                        />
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
                    {workProgress.length > 0 ? (
                      workProgress.map((progressItem, index) => {
                        const typeData = progressItem.type;

                        // Status codes are numbers: 0 = PENDING, 1 = APPROVED, 2 = REJECTED
                        const pmStatus = typeData.pm?.status;
                        const pmApproved = pmStatus === 1; // 1 means APPROVED
                        const pmHasActed =
                          pmStatus !== 0 && pmStatus !== undefined; // 0 means PENDING

                        const dhStatus = typeData.ops?.status;
                        const dhApproved = dhStatus === 1; // 1 means APPROVED

                        // Convert numeric status to string for display
                        const getStatusText = (
                          status: number | undefined | null
                        ) => {
                          if (status === 0) return "Pending";
                          if (status === 1) return "Approved";
                          if (status === 2) return "Rejected";
                          return "Pending";
                        };
                        return (
                          <tr
                            key={typeData.id} // Use type.id instead of progressItem.id
                            className="bg-white border-b border-[#E5EDF9] hover:bg-gray-50 text-xs transition-colors duration-200"
                          >
                            <td className="px-2 py-3 text-center">
                              <input
                                type="checkbox"
                                className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                                checked={checkedRows.includes(typeData.id)} // Use typeData.id
                                onChange={handleRowCheck(typeData.id)} // Use typeData.id
                                aria-label={`Select row ${index + 1}`}
                              />
                            </td>
                            <td className="px-2 py-3 text-center text-[14px] text-[#000000] font-semibold">
                              {index + 1}
                            </td>
                            <td className="px-2 py-3 text-center text-[14px] text-[#071C50] font-normal opacity-50">
                              {typeData.name || "-"}{" "}
                              {/* Use typeData.name instead of type_name */}
                            </td>
                            <td className="px-2 py-3 text-center text-[14px] text-[#071C50] font-normal opacity-50 max-w-[200px]">
                              {typeData.activities
                                ?.map((activity) => activity.name) // Add parameter name
                                .join(", ") || "-"}
                            </td>

                            <td className="px-1 py-2 text-center">
                              <div className="flex justify-center">
                                {typeData.status === 0 ? (
                                  <span className="text-[14px] font-normal text-[#E9AC12]">
                                    Pending
                                  </span>
                                ) : (
                                  <span className="text-[14px] font-normal text-[#48952A]">
                                    Completed
                                  </span>
                                )}
                              </div>
                            </td>
                            <td className="px-2 py-3 text-center text-[14px] text-[#071C50] font-normal opacity-50">
                              Remark 1
                            </td>

                            {/* --- PM STATUS COLUMN --- */}
                            {/* --- PM STATUS COLUMN --- */}
                            <td className="px-2 py-3 text-center">
                              <div className="flex justify-center items-center">
                                {pmStatus === 0 && isPM ? ( // If status is 0 (PENDING)
                                  <SliderToggle />
                                ) : (
                                  // If status is not pending (1 = APPROVED, 2 = REJECTED), show text
                                  <span
                                    className={`text-[14px] font-medium ${
                                      pmStatus === 1
                                        ? "text-[#57A566]" // Green for approved
                                        : pmStatus === 2
                                          ? "text-[#E74242]" // Red for rejected
                                          : "text-gray-500" // Gray for pending (shouldn't reach here)
                                    }`}
                                  >
                                    {getStatusText(pmStatus)}
                                  </span>
                                )}
                              </div>
                            </td>

                            {/* --- PM REMARKS COLUMN --- */}
                            {/* --- PM REMARKS COLUMN --- */}
                            <td className="px-2 py-3 text-center text-[14px] text-[#000000] font-normal">
                              {pmStatus === 0 && isPM ? ( // Show input when status is pending AND user is PM
                                <div className="relative">
                                  <input
                                    type="text"
                                    placeholder="Enter remarks..."
                                    className="w-full px-0 py-1.5 text-xs bg-transparent focus:outline-none border-0 border-b border-gray-300 focus:border-blue-500 transition-colors"
                                  />
                                  {/* Optional underline effect on focus */}
                                  <div className="absolute bottom-0 left-0 w-0 h-0.5 bg-blue-500 transition-all duration-300 group-focus-within:w-full"></div>
                                </div>
                              ) : (
                                <span className="text-[#071C50] font-normal opacity-50">
                                  {typeData.pm?.remarks || "-"}
                                </span>
                              )}
                            </td>

                            {/* --- DH STATUS COLUMN --- */}
                            {/* --- DH STATUS COLUMN --- */}
                            <td className="px-2 py-3 text-center">
                              <div className="flex justify-center items-center">
                                {dhStatus === 0 && isDH ? ( // Only show slider if status is pending AND user is DH
                                  <SliderToggle />
                                ) : (
                                  // Show status text for all other cases
                                  <span
                                    className={`text-[14px] font-medium ${
                                      dhStatus === 1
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
                            {/* --- DH REMARKS COLUMN --- */}
                            <td className="px-2 py-3 text-center text-[14px] text-[#000000] font-normal">
                              {dhStatus === 0 && isDH ? ( // Show input when status is pending AND user is DH
                                <div className="relative">
                                  <input
                                    type="text"
                                    placeholder="Enter remarks..."
                                    className="w-full px-0 py-1.5 text-xs bg-transparent focus:outline-none border-0 border-b border-gray-300 focus:border-blue-500 transition-colors"
                                  />
                                  {/* Optional underline effect on focus */}
                                  <div className="absolute bottom-0 left-0 w-0 h-0.5 bg-blue-500 transition-all duration-300 group-focus-within:w-full"></div>
                                </div>
                              ) : (
                                <span className="text-[#071C50] font-normal opacity-50">
                                  {typeData.ops?.remarks || "-"}
                                </span>
                              )}
                            </td>

                            <td className="px-2 py-3 text-center relative">
                              <HistoryPopover history={[]} />
                            </td>
                          </tr>
                        );
                      })
                    ) : (
                      <tr>
                        <td
                          colSpan={11}
                          className="text-center text-gray-400 text-sm py-6"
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
      </div>

      {checkedRows.length > 0 && (
        <div className="sticky bottom-0 z-30 bg-[#F3F3F3]  p-2 -mb-2 ">
          <div className="flex justify-between items-center">
            <div className="flex gap-3">
              <button
                onClick={handleApprove}
                disabled={isActionLoading || shouldDisableButtons()}
                className={`px-3 py-1 text-sm font-medium text-white border border-transparent rounded-md focus:outline-none focus:ring-offset-2 focus:ring-[#1763D0] transition-colors flex items-center justify-center min-w-[80px] ${
                  isActionLoading || shouldDisableButtons()
                    ? "bg-gray-400 cursor-not-allowed opacity-50"
                    : "bg-[#57A566] hover:bg-[#1763D0]"
                }`}
              >
                {isActionLoading && actionType === "approve" ? (
                  <>
                    <svg
                      className="animate-spin -ml-1 mr-2 h-4 w-4 text-white"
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
                    Approving...
                  </>
                ) : (
                  "Approve"
                )}
              </button>
              <button
                onClick={handleReject}
                disabled={isActionLoading || shouldDisableButtons()}
                className={`px-4.5 py-1 text-sm font-medium text-white border border-transparent rounded-md focus:outline-none focus:ring-offset-2 focus:ring-[#1763D0] transition-colors flex items-center justify-center min-w-[80px] ${
                  isActionLoading || shouldDisableButtons()
                    ? "bg-gray-400 cursor-not-allowed opacity-50"
                    : "bg-[#E74242] hover:bg-[#1763D0]"
                }`}
              >
                {isActionLoading && actionType === "reject" ? (
                  <>
                    <svg
                      className="animate-spin -ml-1 mr-2 h-4 w-4 text-white"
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
                    Rejecting...
                  </>
                ) : (
                  "Reject"
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AttendanceDetail;
