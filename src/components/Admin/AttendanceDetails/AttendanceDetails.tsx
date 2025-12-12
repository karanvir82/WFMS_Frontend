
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
import { useSearchParams } from "next/navigation";
import GoogleMapComponent from "@/components/googleMap/GoogleMapComponent";
import { useAuthSession } from "@/hooks/useAuthSession";
import { toast } from "sonner";
import { formatWorkingHours } from "@/utils/helper";
import { useMemo } from "react";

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
interface Approval {
  status: number | null;
  remarks: string | null;
}

interface SiteVisit {
  id: number;
  circle: string;
  totalSpendHours: string;
  project: string;
  siteId: string;
  activity: string;
  startTime: string;
  endTime: string;
  status: string;
  pm?: Approval;
  ops?: Approval;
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
            className={`mx-auto flex items-center justify-center h-12 w-12 rounded-full ${status === "success" ? "bg-green-100" : "bg-red-100"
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
              className={`px-4 py-2 text-sm font-medium text-white rounded-md ${status === "success"
                ? "bg-green-600 hover:bg-green-700"
                : "bg-red-600 hover:bg-red-700"
                } focus:outline-none focus:ring-2 focus:ring-offset-2 ${status === "success"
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
        className={`flex items-center justify-between w-[120px] px-3 py-1 text-xs font-medium bg-white border rounded-full transition-colors ${getColorClass(
          status
        )} ${disabled ? "opacity-60 cursor-not-allowed" : ""}`}
      >
        <span>{status}</span>
        {!disabled && (
          <svg
            className={`w-3 h-3 ml-2 transition-transform ${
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
  value,
  onChange,
  disabled,
}: {
  value: boolean;
  onChange: (val: boolean) => void;
  disabled?: boolean;
}) => (
  <button
    onClick={() => !disabled && onChange(!value)}
    disabled={disabled}
    type="button"
    className={`relative inline-flex h-4 w-7 items-center rounded-full transition-colors duration-200 focus:outline-none ${
      value ? "bg-[#57A566]" : "bg-[#FF4242]"
    } ${disabled ? "opacity-60 cursor-not-allowed" : "cursor-pointer"}`}
  >
    <span
      className={`inline-block h-2.5 w-2.5 transform rounded-full bg-white transition duration-200 ease-in-out ${
        value ? "translate-x-3.5" : "translate-x-0.5"
      }`}
    />
  </button>
);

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
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <line x1="8" y1="6" x2="21" y2="6"></line>
          <line x1="8" y1="12" x2="21" y2="12"></line>
          <line x1="8" y1="18" x2="21" y2="18"></line>
          <line x1="3" y1="6" x2="3.01" y2="6"></line>
          <line x1="3" y1="12" x2="3.01" y2="12"></line>
          <line x1="3" y1="18" x2="3.01" y2="18"></line>
        </svg>
      </button>

      {isOpen && (
        <div className="absolute right-0 z-50 w-72 mt-2 origin-top-right bg-white rounded-lg shadow-[0_4px_20px_rgba(0,0,0,0.15)] border border-gray-100 p-4">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-medium text-lg text-gray-900">History</h3>
          </div>
          <div className="relative pl-2">
            <div className="absolute top-2 bottom-2 left-[7px] w-[1px] bg-gray-200"></div>
            <div className="space-y-6">
              {history.map((item, idx) => (
                <div key={idx} className="relative pl-6">
                  <div className="absolute left-[3px] top-1.5 w-2.5 h-2.5 bg-white border-2 border-gray-300 rounded-full z-10"></div>
                  <div>
                    <div className="flex flex-wrap items-baseline gap-x-2">
                      <span className="font-medium text-gray-900">
                        {item.role === "employee" ? "Field User" : item.role}
                      </span>
                      <span className="text-xs text-gray-500 font-light">
                        {formatDate(item.date)}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-sm text-gray-600">Added:</span>
                      <span
                        className={`px-3 py-0.5 rounded text-xs font-medium ${
                          item.status === "Completed" ||
                          item.status === "COMPLETED" || 
                          item.status === "Approved"
                            ? "bg-[#4BAF47] text-white"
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
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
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
  const { userInfo, status: sessionStatus } = useAuthSession();
  const params = useParams();
  const employeeId = Number(params?.id);
  const userRole = userInfo?.role;
  const searchParams = useSearchParams();
  const selectedDate = searchParams.get("date") as string;
  const [opsStatus, setOpsStatus] = useState<number | null>(null);
  const [pmStatus, setPmStatus] = useState<number | null>(null);
  const [distance, setDistance] = useState<number | null>(null);

  const [materialList, setMaterialList] = useState<MaterialItem[]>([]);
  const [typeActivityList, setTypeActivityList] = useState<TypeActivity[]>([]);
  const [siteVisits, setSiteVisits] = useState<SiteVisit[]>([]);

  const [actionType, setActionType] = useState<"approve" | "reject" | null>(
    null
  );
  const [isActionLoading, setIsActionLoading] = useState(false);

  const isPM = userRole === pm || userRole === "PM" ;
  const isDH = userRole === ops || userRole === "OOPS" || userRole === "DH" ;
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
  const [activeTab, setActiveTab] = useState<"material" | "type">("type");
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

  const geoTrackingCoords = useMemo(() => {
    return geoData?.data?.map((item) => ({
      lat: item.latitude,
      lng: item.longitude,
    })) ?? [];
  }, [geoData]);

  const users = apiData?.data?.employee;
  console.log("userrr", users)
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

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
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
      total_working_hours: calculateHours(
        selectedSite?.start_time,
        selectedSite?.end_time
      ),
      project: selectedSite?.project?.name || "-",
      circle: selectedSite?.circle?.name || "-",
      visitNumber: workSites.findIndex((w) => w.id === selectedId) + 1,
      status: "completed",
      totalWorkingHours: selectedSite?.total_working_hours || "-",
    }
    : null;
  console.log("timeeee", timeSummary)
  const [remark, setRemark] = useState("");
  const [statusText, setStatusText] = useState("");

  const { mutate: approveWork, isPending } = useWorkApprove({
    onSuccess: (res) => {
      setIsActionLoading(false);
      const isApproved = res?.data?.status === 1;

      toast.success(
        res?.message)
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
      toast.error("Missing work site or employee ID.");
      return;
    }

    if (userRole === "PM" && !remark.trim()) {
      toast.error("Please enter remarks before approving.");
      return;
    }

    setIsActionLoading(true);
    setActionType("approve");

    approveWork({
      work_site_id: selectedId,
      employee_id: employeeId,
      status: 1,
      remarks:
        userRole === "PM"
          ? remark
          : remark || "-",
    });
  };

  const handleReject = () => {
    if (!selectedId || !employeeId) {
      toast.error("Missing work site or employee ID.");
      return;
    }

    if (userRole === "PM" && !remark.trim()) {
      toast.error("Please enter remarks before rejecting.");
      return;
    }

    setIsActionLoading(true);
    setActionType("reject");

    approveWork({
      work_site_id: selectedId,
      employee_id: employeeId,
      status: 2,
      remarks:
        userRole === "PM"
          ? remark
          : remark || "-",
    });
  };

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

  // useEffect(() => {
  //   if (workSiteProgressData?.data) {
  //     setIsApprovedByPM(workSiteProgressData.data.approved_by_pm || false);
  //     setIsApprovedByOps(workSiteProgressData.data.approved_by_ops || false);
  //   }
  // }, [workSiteProgressData]);

  // Determine if buttons should be disabled based on role and approval status
  const shouldDisableButtons = () => {
    if ((userRole === "PM" || userRole === "Admin") && isStatusFinal(pmStatus)) {
      return true;
    }
    if ((userRole === "ops" || userRole === "Admin") && isStatusFinal(opsStatus)) {
      return true;
    }
    if (isStatusFinal(pmStatus) && isStatusFinal(opsStatus)) {
      return true;
    }

    return false;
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

  return (
    <div className="container  bg-white dark:bg-gray-900 ">
      <div className="flex justify-between items-center mb-1 mt-[-6px]">
        <div className="flex items-center space-x-2">
          <button className="flex items-center text-xl font-medium bg-transparent border-none outline-none appearance-none cursor-pointer text-black">
            <span>Attendance Record</span>
            <svg
              className="w-4 h-4 text-gray-600 ml-2"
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
        </div>

          <div className="relative main-menu">
            <button className="px-1.5 py-1 flex bg-[#FAFAFA] items-center justify-center text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 border border-gray-300 dark:border-gray-600 rounded-[3px] hover:bg-gray-100 dark:hover:bg-gray-700">
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                <path d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z" />
              </svg>
            </button>
          </div>
        </div>
      </div>
      <div className="border border-[#E5EDF9] rounded-[8px] mb-1 p-3">
        <div className="flex justify-between px-2">
          <div className="flex flex-col py-2">
            <div className="flex items-start gap-3">
              <div className="w-14 h-14 bg-[rgba(100,121,171,0.19)] mt-2 rounded-full flex items-center justify-center text-xl font-semibold text-[rgba(7, 28, 80, 0.44)] ">
                {getInitials(users?.name)}
              </div>
              <div>
                <h4 className="text-[21px] font-semibold text-[#000000] mb-1 mt-1">
                  {users?.name}
                </h4>
                <p className="text-[rgba(7, 28, 80, 0.5)] text-xs mt-1 ">
                  {users?.phone}
                </p>
              </div>
            </div>
            <div className="flex gap-4 mt-2">
              {/* <a
                href="#"
                className="text-[#7d9be7] font-semibold text-sm underline"
              >
                Edit
              </a> */}
              <a href="#" className="text-[#7d9be7] font-semibold text-sm">
                {users?.circle?.name}
              </a>
            </div>
          </div>

          <div className="flex flex-col py-1 text-[#071c50] pl-18 border-l border-[#e5edf9] pr-6">
            <div className="">
              <div className="grid grid-cols-[120px_1fr] items-center mb-1">
                <span className="text-[16px] text-[#0E3A7A] font-semibold ">
                  Today Status
                </span>
                <span className="text-xs font-medium">
                  {users?.designation || ""}
                </span>
              </div>
              <div className="grid grid-cols-[120px_1fr] items-center">
                <span className="text-sm font-normal opacity-50">
                  Reported to
                </span>
                <div className="flex items-center gap-0.5">

                  <span className="text-xs font-medium ">
                    {users?.reporting_manager?.name || ""}
                  </span>
                </div>
              </div>
              <div className="grid grid-cols-[120px_1fr] items-center">
  {/* Label */}
  <span className="text-[14px] text-[#071c50]  tracking-[0] font-normal opacity-50">
    Approval
  </span>
  
  {/* Custom Dropdown Component */}
  <div className="flex justify-start">
    <ApprovalDropdown />
  </div>
</div>
            </div>
          </div>
        </div>
      </div>
      <div className=" px-2 py-1 border border-[#e3e3e3]  bg-white  ">
        <h3 className="text-md font-semibold text-[#071C50] mb-1">
          Shift Details
        </h3>
        <div className="flex gap-3">
          <div className="flex-1">
            <div className=" border border-[#e3e3e3] p-2 mb-1">
              <div className=" p-1 ">
                <h4 className="text-sm font-semibold text-black">
                  Sites Visit Today
                </h4>
              </div>

              {workSites.map((visit, index) => (
                <div
                  key={visit.id}
                  onClick={() => setSelectedId(visit.id)}
                  className={`mb-3 py-3 px-2 rounded-md cursor-pointer transition-all duration-200 border border-[#e3e3e3]
            ${selectedId === visit.id
                      ? "bg-gray-50 shadow-[0px_4px_4px_0px_#5A5A5A40]"
                      : "bg-white shadow-[0px_4px_4px_0px_#5A5A5A40]"
                    }`}
                >
                  <div className="flex items-center gap-3 mb-1">
                    <span className=" text-black px-2 py-1 border bg-white rounded-full text-xs font-medium w-6 h-6 flex items-center justify-center">
                      {index + 1}
                    </span>
                    <span className="text-[#E97D29] font-medium text-xs">
                      {visit?.site?.site_id}
                    </span>
                  </div>
                  <div className="flex justify-between text-xs text-black">
                    <div className="ml-9">
                      <div className="mb-1 text-xs font-normal whitespace-nowrap">
                        Total Spend Hours
                      </div>
                      <div className="font-light text-xs whitespace-nowrap">
                        {visit?.total_working_hours || "-"}
                      </div>
                    </div>
                    <div>
                      <div className="mb-1 text-xs font-normal">Project</div>
                      <div className="font-light text-xs">
                        {visit?.project?.name || ""}
                      </div>
                    </div>
                    <div>
                      <div className="mb-1 text-xs font-normal">Circle</div>
                      <div className="font-light text-xs">
                        {visit?.circle?.name || ""}
                      </div>
                    </div>

                    <div>
                      <div className="mb-1 text-xs font-normal">Start Time</div>
                      <div className="font-light text-xs">
                        {formatTimeOnly(visit?.start_time)}
                      </div>
                    </div>
                    <div>
                      <div className="mb-1 text-xs font-normal">End Time</div>
                      <div className="font-light text-xs">
                        {formatTimeOnly(visit?.end_time)}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

                    <div>
                      <div className=" text-[13.75px] font-normal whitespace-nowrap">
                        Latitude
                      </div>
                      <div className="font-light text-[13.75px] whitespace-nowrap">
                        {"N/A"}
                      </div>
                    </div>

                    <div className="mr-2">
                      <div className=" text-[13.75px] font-normal whitespace-nowrap">
                        Longitude
                      </div>
                      <div className="font-light text-[13.75px] whitespace-nowrap">
                        {"N/A"}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="w-96">
            <div className="mb-2">
              <div className="mb-2">
                <div className="mb-2">
                  <GoogleMapComponent
                    coords={geoTrackingCoords}
                    zoom={14}
                    onDistanceCalculated={(km) => setDistance(km)}
                    className="h-60 border border-[#e3e3e3]"
                  />
                </div>
              </div>
            </div>
            {distance !== null && distance > 0 && (
              <div className="text-sm font-medium mb-2 pl-1 mx-1 py-1 text-black border border-[#e3e3e3] ">
                Distance Covered: {distance.toFixed(2)} km
              </div>
            )}
            {timeSummary ? (
              <div className="bg-white border border-[#E5EDF9] rounded-[8px] py-[0.5px] px-2">
                <div className="flex justify-between items-center mx-2 ">
                  <h4 className=" font-medium text-black text-[16px]">
                    {timeSummary?.distance || ""}
                  </h4>
                  <span className="text-[#E97D29] font-normal  text-[15px] ">
                    {timeSummary?.site || ""}
                  </span>
                </div>
                <div className="mb-2 border-b border-[#E5EDF9] "></div>
                <div className="flex justify-between text-black font-light items-center text-[13.75px] mx-2 ">
                  <div> Captured Latitude</div>
                  <div> N/A</div>
                </div>
                <div className="flex justify-between text-black font-light items-center text-[13.75px] mx-2 ">
                  <div> Captured Longitude</div>
                  <div> N/A</div>
                </div>

                {/*
                  <div className="flex justify-between items-center text-xs mx-2 mb-1">
                    <span className="text-black">Status</span>
                    <span className="text-xs text-black">
                      {getStatusText()}
                    </span>
                  </div>
                  <div className="px-2">
                    <div className="mt-2">
                      <label className="block text-xs font-normal text-gray-700">
                        Remarks
                      </label>
                      <input
                        type="text"
                        value={remark}
                        onChange={(e) => setRemark(e.target.value)}
                        placeholder="Remarks By DH"
                        className="mt-1 w-full rounded-md border border-gray-300 px-3 py-1 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                      />
                    </div>
                  </div>
                </div> */}
                {/*  */}
              </div>
            ) : (
              <div className="bg-white border border-gray-200 rounded-lg p-4"></div>
            )}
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
                  ? "text-black font-normal after:absolute after:bottom-[1px] after:left-0 after:w-full after:h-[1px] after:bg-[#E97D29]"
                  : "text-gray-500 hover:text-black"
              }`}
            >
              Type/Activity
            </button>
            <button
              onClick={() => setActiveTab("material")}
              className={`relative pb-1 text-[15.71px] font-regular transition-colors ${
                activeTab === "material"
                  ? "text-black font-normal after:absolute after:bottom-[1px] after:left-0 after:w-full after:h-[1px] after:bg-[#E97D29]"
                  : "text-gray-500 hover:text-black"
              }`}
            >
              Material List
            </button>
            <button
              onClick={() => setActiveTab("reburisment")}
              className={`relative pb-1 text-[15.71px] font-regular transition-colors ${
                activeTab === "reburisment"
                  ? "text-black font-normal after:absolute after:bottom-[1px] after:left-0 after:w-full after:h-[1px] after:bg-[#E97D29]"
                  : "text-gray-500 hover:text-black"
              }`}
            >
              Reburisment
            </button>
            <button
              onClick={() => setActiveTab("wwc")}
              className={`relative pb-1 text-[15.71px] font-regular transition-colors ${
                activeTab === "wwc"
                  ? "text-black font-normal after:absolute after:bottom-[1px] after:left-0 after:w-full after:h-[1px] after:bg-[#E97D29]"
                  : "text-gray-500 hover:text-black"
              }`}
            >
              WWC Status
            </button>
            <button
              onClick={() => setActiveTab("billing")}
              className={`relative pb-1 text-[15.71px] font-regular transition-colors ${
                activeTab === "billing"
                  ? "text-black font-normal after:absolute after:bottom-[1px] after:left-0 after:w-full after:h-[1px] after:bg-[#E97D29]"
                  : "text-gray-500 hover:text-black"
              }`}
            >
              Billing Status
            </button>
          </div>
          {isPM || isDH?(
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
          ):null}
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
              
              const workProgress = workSiteProgressData?.data?.work_progress || [];
              const allIds = workProgress.map((item) => item.id);
              const allChecked = allIds.length > 0 && checkedRows.length === allIds.length;

              // --- Handlers ---
              const handleHeaderCheck = (e: React.ChangeEvent<HTMLInputElement>) => {
                if (e.target.checked) {
                  setCheckedRows(allIds);
                } else {
                  setCheckedRows([]);
                }
              };
              const handleRowCheck = (id: number) => (e: React.ChangeEvent<HTMLInputElement>) => {
                if (e.target.checked) {
                  setCheckedRows((prev) => [...prev, id]);
                } else {
                  setCheckedRows((prev) => prev.filter((rowId) => rowId !== id));
                }
              };

              // --- Table Render ---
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
                    {workProgress.length ? (
                      workProgress.map((progressItem, index) => {
                      const pmStatus = progressItem.Pm?.status;
                      const pmApproved = pmStatus === "Approved" || pmStatus === "Completed";
                      const pmHasActed = pmStatus && pmStatus !== "Pending";

                      const dhStatus = progressItem.oops?.status;
                      const dhApproved = dhStatus === "Approved" || dhStatus === "Completed";
                      
                      return (
                        <tr key={progressItem.id} className="bg-white border-b border-[#E5EDF9] hover:bg-gray-50 text-xs transition-colors duration-200">
                          <td className="px-2 py-3 text-center">
                            <input
                              type="checkbox"
                              className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                              checked={checkedRows.includes(progressItem.id)}
                              onChange={handleRowCheck(progressItem.id)}
                              aria-label={`Select row ${index + 1}`}
                            />
                          </td>
                          <td className="px-2 py-3 text-center text-[14px] text-[#000000] font-semibold">{index + 1}</td>
                          <td className="px-2 py-3 text-center text-[14px] text-[#071C50] font-normal opacity-50">{progressItem.type_name || "-"}</td>
                          <td className="px-2 py-3 text-center text-[14px] text-[#071C50] font-normal opacity-50 max-w-[200px]">{progressItem.activities?.map((a) => a.name).join(", ") || "-"}</td>

                          <td className="px-1 py-2 text-center">
                            <div className="flex justify-center">
                              <StatusDropdown initialStatus={progressItem.status || "Pending"} disabled={false} />
                            </div>
                          </td>
                          <td className="px-2 py-3 text-center text-[14px] text-[#071C50] font-normal opacity-50">Remark 1</td>

                          {/* --- PM STATUS COLUMN --- */}
                          <td className="px-2 py-3 text-center">
                             <div className="flex justify-center items-center">
                               {isDH || isHR ? (
                                 <span className={`text-[14px] font-medium ${pmApproved ? "text-[#57A566]" : "text-[#E74242]"}`}>
                                   {pmStatus || "Pending"}
                                 </span>
                               ) : (
                                 <SmallToggle 
                                    value={pmApproved}
                                    onChange={(v) => console.log('PM Toggle', v)}
                                    disabled={!isPM && !pmHasActed} 
                                 />
                               )}
                             </div>
                          </td>

                          {/* --- PM REMARKS COLUMN --- */}
                          <td className="px-2 py-3 text-center text-[14px] text-[#000000] font-normal">
                             {isPM && !pmHasActed ? (
                                <input type="text" placeholder="PM Remarks" className="border border-gray-300 rounded px-2 py-1 text-xs w-full focus:outline-none" />
                             ) : (
                                <span>{progressItem.Pm?.remarks_by_pm || "-"}</span>
                             )}
                          </td>
                          {/* --- DH STATUS COLUMN --- */}
                          <td className="px-2 py-3 text-center">
                            <div className="flex justify-center items-center">
                              {isHR ? (
                                 <span className={`text-[14px] font-medium ${dhApproved ? "text-[#57A566]" : "text-[#E74242]"}`}>
                                   {dhStatus || "Pending"}
                                 </span>
                              ) : (
                                 <SmallToggle 
                                    value={!!dhApproved} 
                                    onChange={(v) => console.log('DH Toggle', v)}
                                    disabled={isPM || (isDH && !pmApproved)}
                                 />
                              )}
                            </div>
                          </td>
                          {/* --- DH REMARKS COLUMN --- */}
                          <td className="px-2 py-3 text-center text-[14px] text-[#000000] font-normal">
                             {isDH && pmApproved && !dhStatus ? (
                                <input type="text" placeholder="DH Remarks" className="border border-gray-300 rounded px-2 py-1 text-xs w-full focus:outline-none" />
                             ) : (
                                <span>{progressItem.oops?.remarks_by_oops || "-"}</span>
                             )}
                          </td>
                          <td className="px-2 py-3 text-center relative"><HistoryPopover history={progressItem.history || []} /></td>
                        </tr>
                      );
                    })
                    ) : (
                      <tr><td colSpan={11} className="text-center text-gray-400 text-sm py-6">No activities available</td></tr>
                    )}
                  </tbody>
                </table>
              );
            })()}
          </div>
        </div>
      </div>

      <div className="container mx-auto bg-white dark:bg-gray-900 ">
        {/* ... all your existing JSX ... */}

        {/* Add Modal at the end */}
      </div>
    </div>
  );
};

export default AttendanceDetail;
