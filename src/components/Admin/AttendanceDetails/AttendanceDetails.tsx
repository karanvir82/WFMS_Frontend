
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

  useEffect(() => {
    if (workSiteProgressData?.data) {
      const pmStatus = selectedSite?.pm?.status ?? null;
      const opsStatus = selectedSite?.ops?.status ?? null;
      setPmStatus(pmStatus);
      setOpsStatus(opsStatus);
    }
  }, [workSiteProgressData, selectedSite]);

  const isStatusFinal = (status: number | null) => status === 1 || status === 2;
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

  const getStatusLabel = (status: number | null | undefined, role: string) => {
    if (status === 1) return `Approved `;
    if (status === 2) return `Rejected `;
    if (status === 0 || status === null || status === undefined) return "Pending";
    return "-";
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
    <div className="container mx-auto bg-white dark:bg-gray-900 ">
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
            <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
              <path d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z" />
            </svg>
          </button>
        </div>
      </div>
      <div className="border border-[#e3e3e3]  mb-1 ">
        <div className="flex justify-between px-2">
          <div className="flex flex-col py-2">
            <div className="flex items-start gap-3">
              <div className="w-13 h-13 bg-[rgba(100,121,171,0.19)] rounded-full flex items-center justify-center text-xl font-semibold text-[rgba(7, 28, 80, 0.44)] ">
                {getInitials(users?.name)}
              </div>
              <div>
                <h4 className="text-md font-semibold text-[#071C50] mb-2 mt-1">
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

          <div className="flex flex-col text-[#071c50] py-0.5 pl-8 border-l border-[#e5edf9]">
            <h4 className="text-md font-medium mb-0.5">Current Status</h4>
            <div className="space-y-1">
              <div className="grid grid-cols-[120px_1fr] items-center">
                <span className="text-sm font-normal opacity-50">
                  Designation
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
                <span className="text-sm font-normal opacity-50">Date</span>
                <span className="text-xs font-medium opacity-50">
                  📅 {selectedDate || new Date().toLocaleDateString("en-GB")}
                </span>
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

            <div className="border border-[#e3e3e3] px-2 py-3">
              <div className="flex space-x-6">
                <button
                  onClick={() => setActiveTab("type")}
                  className={`relative pb-1 text-sm font-semibold transition-colors ${activeTab === "type"
                    ? "text-black font-normal after:absolute after:bottom-[1px] after:left-0 after:w-full after:h-[1px] after:bg-[#E97D29]"
                    : "text-gray-500 hover:text-black"
                    }`}
                >
                  Type/Activity
                </button>
                {/* <button
                  onClick={() => setActiveTab("material")}
                  className={`relative pb-1 text-sm font-semibold transition-colors ${
                    activeTab === "material"
                      ? "text-black font-normal after:absolute after:bottom-[1px] after:left-0 after:w-full after:h-[1px] after:bg-[#E97D29]"
                      : "text-gray-500 hover:text-black"
                  }`}
                >
                  Material List
                </button> */}
              </div>

              {/* Description */}
              <p className="text-sm text-black mb-2 mx-1 mt-2">
                Description from the employee or user regarding the material use
                will mention in this place.
              </p>

              {/* Conditional Rendering */}
              {activeTab === "material" ? (
                <div>
                  <table className="w-full [&>thead>tr>th]:py-2 [&>tbody>tr>td]:py-2 mx-1">
                    <thead className="bg-[#F4F8FB]">
                      <tr>
                        <th className="px-2 text-left text-xs font-medium text-gray-500">
                          Sr.No.
                        </th>
                        <th className="px-2 text-left text-xs font-medium text-gray-500">
                          Material Name
                        </th>
                        <th className="px-2 text-left text-xs font-medium text-gray-500">
                          Unit
                        </th>
                        <th className="px-2 text-left text-xs font-medium text-gray-500">
                          Material Code
                        </th>
                        <th className="px-2 text-left text-xs font-medium text-gray-500">
                          Consumed Quantity
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {materialList.map((item, index) => (
                        <tr
                          key={item.id}
                          className="bg-white border-b border-[#e3e3e3] hover:bg-gray-50 text-xs transition-colors duration-200"
                        >
                          <td className="px-2 text-gray-600">{index + 1}</td>
                          <td className="px-2 text-gray-600">
                            {item.materialName || ""}
                          </td>
                          <td className="px-2 text-gray-600">{item.unit}</td>
                          <td className="px-2 text-gray-600">
                            {item.materialCode || ""}
                          </td>
                          <td className="px-2 text-gray-600">
                            {item.consumedQuantity || ""}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div>
                  <table className="w-full [&>thead>tr>th]:py-2 [&>tbody>tr>td]:py-2 mx-1">
                    <thead className="bg-[#F4F8FB]">
                      <tr>
                        <th className="px-4 text-left text-xs font-medium text-gray-500">
                          Sr.No.
                        </th>
                        <th className="px-4 text-left text-xs font-medium text-gray-500">
                          Type
                        </th>
                        <th className="px-4 text-left text-xs font-medium text-gray-500">
                          Activity
                        </th>
                        <th className="px-4 text-left text-xs font-medium text-gray-500">
                          Status
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {workSiteProgressData?.data?.activities?.length ? (
                        workSiteProgressData?.data?.activities?.length ? (
                          workSiteProgressData.data.activities.map((act, index) => (
                            <tr
                              key={act.id}
                              className="bg-white border-b border-[#e3e3e3] hover:bg-gray-50 text-xs transition-colors duration-200"
                            >
                              <td className="px-4 text-gray-600">{index + 1}</td>
                              <td className="px-4 text-gray-600">{act.type_name || "-"}</td>
                              <td className="px-4 text-gray-600">{act.activity_name || "-"}</td>
                              <td className="px-4 text-gray-600">{act.status || "-"}</td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td
                              colSpan={4}
                              className="text-center text-gray-400 text-xs py-3"
                            >
                              No activities available
                            </td>
                          </tr>
                        )
                      ) : (
                        <tr>
                          <td
                            colSpan={4}
                            className="text-center text-gray-400 text-xs py-3"
                          >
                            No activities available
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              )}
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
              <div className="bg-white border border-[#e3e3e3]  py-2">
                
                <div className="flex justify-between items-center mx-2">
                  
                  <h4 className=" font-medium  text-black text-sm">
                     Summary
                  </h4>
                  <span className="text-[#E97D29] font-normal  text-xs ">
                    {timeSummary?.site || ""}
                  </span>
                </div>
                

                

                <div className="space-y-1 mb-1 border-t border-[#E5EDF9]">
                  <div className="flex justify-between items-center border-b border-[#E5EDF9] py-1 px-2">
                    <span className="flex items-center text-xs text-black font-normal">
                      <svg
                        className="w-4 h-4 mr-2 text-[#167BE3]"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path
                          fillRule="evenodd"
                          d="M3 3a1 1 0 011 1v12a1 1 0 11-2 0V4a1 1 0 011-1zm7.707 3.293a1 1 0 010 1.414L9.414 9H17a1 1 0 110 2H9.414l1.293 1.293a1 1 0 01-1.414 1.414l-3-3a1 1 0 010-1.414l3-3a1 1 0 011.414 0z"
                          clipRule="evenodd"
                        />
                      </svg>
                      Sign In Time
                    </span>
                    <span className="text-xs text-black font-normal">
                      {timeSummary?.signInTime || ""}
                    </span>
                  </div>
                  <div className="flex justify-between items-center px-2 py-1 border-b border-[#E5EDF9]">
                    <span className="flex items-center text-xs text-black font-normal">
                      <svg
                        className="w-4 h-4 mr-2 text-[#167BE3]"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path
                          fillRule="evenodd"
                          d="M17 3a1 1 0 011 1v12a1 1 0 11-2 0V4a1 1 0 011-1zM9.707 6.293a1 1 0 010 1.414L11.414 9H3a1 1 0 110 2h8.414l-1.707 1.293a1 1 0 101.414 1.414l3-3a1 1 0 000-1.414l-3-3a1 1 0 00-1.414 0z"
                          clipRule="evenodd"
                        />
                      </svg>
                      Sign Out Time
                    </span>
                    <span className="text-xs text-black font-normal">
                      {timeSummary?.signOutTime || ""}
                    </span>
                  </div>
                </div>

                <div className="  pb-1">
                  <h5 className="text-xs font-medium text-black mb-1 mx-2">
                    Details
                  </h5>
                  <div className="space-y-1 text-xs mx-2">
                    <div className="flex justify-between text-[11px]">
                      <span className="text-black">Total Working Hours</span>
                      <span className="text-black">
                        {formatWorkingHours(users?.total_working_hours)}
                      </span>
                    </div>
                    <div className="flex justify-between text-[11px]">
                      <span className="text-black">Project</span>
                      <span className="text-black">
                        {timeSummary?.project || ""}
                      </span>
                    </div>
                    <div className="flex justify-between text-[11px]">
                      <span className="text-black">Site ID</span>
                      <span className="text-black">
                        {timeSummary?.circle || ""}
                      </span>
                    </div>

                    <div className="flex justify-between text-[11px]">
                      <span className="text-black">Visit Number</span>
                      <span className="text-black">
                        {timeSummary?.visitNumber || ""}
                      </span>
                    </div>
                    {/* <div className="flex justify-between text-[11px]">
                      <span className="text-black">Status</span>
                      <span className="text-black">-</span>
                    </div> */}
                  </div>
                </div>

                {/* Role-based Approval/Remarks UI */}
                {/* Admin: Only show DH Approval Status/Remarks, hide buttons */}
                {userRole === "Admin" && (
                  <>
                    <div className="mb-2 pt-2 border-t border-[#E5EDF9] ">
                      <div className="flex justify-between items-center text-xs mx-2 mb-1">
                        <span className="text-black font-medium">PM Approval Status:</span>
                        <span className="text-xs text-black">
                          {getStatusLabel(selectedSite?.pm?.status, "PM")}
                        </span>
                      </div>
                      <div className="flex justify-between items-center text-xs mx-2 mb-1">
                        <span className="text-black font-medium">Remarks:</span>
                        <span className="text-xs text-black">
                          {selectedSite?.pm?.remarks || "-"}
                        </span>
                      </div>
                    </div>
                    <div className="mb-2  ">
                      <div className="flex justify-between items-center text-xs mx-2 mb-1">
                        <span className="text-black font-medium">DH Approval Status:</span>
                        <span className="text-xs text-black">
                          {getStatusLabel(selectedSite?.ops?.status, "DH")}
                        </span>
                      </div>
                      <div className="flex justify-between items-center text-xs mx-2 mb-1">
                        <span className="text-black font-medium">Remarks:</span>
                        <span className="text-xs text-black">
                          {selectedSite?.ops?.remarks || "-"}
                        </span>
                      </div>
                    </div>
                  </>
                )}

                {userRole === "PM" && (
                  <>
                    <div className="mb-2 border-b border-[#E5EDF9] ">
                      <div className="flex justify-between items-center text-xs mx-2 mb-1">
                        <span className="text-black font-medium">DH Approval Status:</span>
                        <span className="text-xs text-black">
                          {getStatusLabel(selectedSite?.ops?.status, "DH")}
                        </span>
                      </div>
                      <div className="flex justify-between items-center text-xs mx-2 mb-1">
                        <span className="text-black font-medium">Remarks:</span>
                        <span className="text-xs text-black">
                          {selectedSite?.ops?.remarks || "-"}
                        </span>
                      </div>
                    </div>
                    {/* PM Status/Remarks */}
                    <div className="mb-2 border-b border-[#E5EDF9] ">
                      <div className="flex justify-between items-center text-xs mx-2 mb-1">
                        <span className="text-black font-medium">PM Approval Status:</span>
                        <span className="text-xs text-black">
                          {getStatusLabel(selectedSite?.pm?.status, "PM")}
                        </span>
                      </div>
                      <div className="px-2">
                        <div className="flex justify-between items-center text-xs  mb-1">
                          <span className="text-black font-medium">Remarks:</span>
                          <span className="text-xs text-black">
                            {selectedSite?.pm?.remarks || "-"}
                          </span>
                        </div>
                      </div>
                    </div>
                    {/* test */}
                    {selectedSite?.pm?.status === 0 || selectedSite?.pm?.status === null || selectedSite?.pm?.status === undefined ? (
                      <>
                        <div className="mt-2 mb-2 mx-2">
                          <label className="block text-xs  text-black font-medium">
                            Remarks by PM
                          </label>
                          <input
                            type="text"
                            // value={selectedSite?.ops?.status !== undefined && selectedSite?.ops?.status !== null ? (selectedSite?.ops?.remarks || "") : remark}
                            onChange={e => setRemark(e.target.value)}
                            placeholder="Enter remarks before approve/reject"
                            className={`mt-1 w-full rounded-md border border-gray-300 px-3 py-1 text-sm focus:ring-2 text-black focus:ring-blue-500 focus:outline-none ${selectedSite?.pm?.status !== undefined && selectedSite?.pm?.status !== null ? "bg-gray-100" : ""}`}

                          />
                        </div>
                        <div className="flex gap-3 mx-2">
                          <button
                            onClick={handleApprove}
                            disabled={isActionLoading || shouldDisableButtons()}
                            className={`px-3 py-1 text-xs font-medium text-white border border-transparent rounded-md focus:outline-none focus:ring-offset-2 focus:ring-[#1763D0] transition-colors flex items-center justify-center min-w-[80px] ${isActionLoading || shouldDisableButtons()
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
                            className={`px-4.5 py-1 text-xs font-medium text-white border border-transparent rounded-md focus:outline-none focus:ring-offset-2 focus:ring-[#1763D0] transition-colors flex items-center justify-center min-w-[80px] ${isActionLoading || shouldDisableButtons()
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
                      </>
                    ) : null}
                  </>
                )}
                {/* Ops: Show PM Approval Status/Remarks, and DH Approval/Remarks input if not yet approved, else show status/remarks from API, hide buttons after action */}
                {userRole === "ops" && (
                  <>
                    {/* PM Status/Remarks */}
                    <div className="mb-2 border-b border-[#E5EDF9] ">
                      <div className="flex justify-between items-center text-xs mx-2 mb-1">
                        <span className="text-black font-medium">PM Approval Status:</span>
                        <span className="text-xs text-black">
                          {getStatusLabel(selectedSite?.pm?.status, "PM")}
                        </span>
                      </div>
                      <div className="px-2">
                        <div className="flex justify-between items-center text-xs mb-1">
                          <span className="text-black font-medium">Remarks:</span>
                          <span className="text-xs text-black">
                            {selectedSite?.pm?.remarks || "-"}
                          </span>
                        </div>
                      </div>
                    </div>
                    {/* DH Status/Remarks */}
                    <div className="mb-2 border-b border-[#E5EDF9] ">
                      <div className="flex justify-between items-center text-xs mx-2 mb-1">
                        <span className="text-black font-medium">DH Approval Status:</span>
                        <span className="text-xs text-black">
                          {getStatusLabel(selectedSite?.ops?.status, "DH")}
                        </span>
                      </div>
                      <div className="px-2">
                        <div className="flex justify-between items-center text-xs  mb-1">
                          <span className="text-black font-medium">Remarks:</span>
                          <span className="text-xs text-black">
                            {selectedSite?.ops?.remarks || "-"}
                          </span>
                        </div>
                      </div>
                    </div>
                    {/* Show buttons only if not yet approved/rejected by DH */}
                    {selectedSite?.ops?.status === 0 || selectedSite?.ops?.status === null || selectedSite?.ops?.status === undefined ? (
                      <>
                        <div className="mt-2 mx-2">
                          <label className="block text-xs  text-black font-medium">
                            Remarks by DH
                          </label>
                          <input
                            type="text"
                            // value={selectedSite?.ops?.status !== undefined && selectedSite?.ops?.status !== null ? (selectedSite?.ops?.remarks || "") : remark}
                            onChange={e => setRemark(e.target.value)}
                            placeholder="Enter remarks before approve/reject"
                            className={`mt-1 w-full rounded-md border border-gray-300 px-3 py-1 text-sm focus:ring-2 text-black focus:ring-blue-500 focus:outline-none ${selectedSite?.ops?.status !== undefined && selectedSite?.ops?.status !== null ? "bg-gray-100" : ""}`}

                          />
                        </div>
                        <div className="flex gap-3 mt-3 mx-2">
                          <button
                            onClick={handleApprove}
                            disabled={isActionLoading || shouldDisableButtons()}
                            className={`px-3 py-1 text-xs font-medium text-white border border-transparent rounded-md focus:outline-none focus:ring-offset-2 focus:ring-[#1763D0] transition-colors flex items-center justify-center min-w-[80px] ${isActionLoading || shouldDisableButtons()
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
                            className={`px-4.5 py-1 text-xs font-medium text-white border border-transparent rounded-md focus:outline-none focus:ring-offset-2 focus:ring-[#1763D0] transition-colors flex items-center justify-center min-w-[80px] ${isActionLoading || shouldDisableButtons()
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
                      </>
                    ) : null}
                  </>
                )}
              </div>
            ) : (
              <div className="bg-white border border-gray-200 rounded-lg p-4">
                <h4 className="text-base font-semibold text-gray-900 mb-4">
                  Time Summary
                </h4>
                <p className="text-sm text-gray-600">
                  No work records available for today.
                </p>
              </div>
            )}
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
