"use client";
import React, { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Lottie from "react-lottie-player";
import loadingSpinner from "@/assets/animations/Loading-Spinner.json";

interface AttendanceRecord {
  id: number;
  date: string;
  employee_name: string;
  employee_id: number;
  clock_in: string;
  clock_out: string;
  working_hours: string;
  apply_waiver: string;
  status: string;
  can_hr_mark_attendance: boolean;
}

interface EmployeeData {
  employee_id: number;
  employee_code: string;
  name: string;
  short_name: string;
  dob: string;
  gender: string | null;
  email: string;
  role: string;
  permissions: Array<{
    feature_id: number;
    feature_name: string;
    access_levels: Array<{
      access_id: number;
      access: string;
    }>;
  }>;
  team: string | null;
}

interface AttendanceDetail {
  id: number;
  employee_id: number;
  employee_name?: string;
  checkin: {
    time: string;
    latitude: number;
    longitude: number;
  };
  checkout: {
    time: string;
    latitude: number;
    longitude: number;
  };
  work_hours: string;
  created_at: string;
  status?: string | number;
  can_hr_mark_attendance?: boolean;
}

interface Status {
  code: number;
  name: string;
}

interface Props {
  recordId: number;
  currentStatus: string;
  can_hr_mark_attendance: boolean;
  handleApprovalToggle: (recordId: number, newStatus: string) => Promise<void>;
  statusMap: Status[];
}

type SortField =
  | "date"
  | "employee_name"
  | "clock_in"
  | "clock_out"
  | "working_hours"
  | "apply_waiver";

const StatusDropdown: React.FC<Props> = ({
  recordId,
  currentStatus,
  can_hr_mark_attendance,
  handleApprovalToggle,
  statusMap,
}) => {
  const [selectedStatus, setSelectedStatus] = useState(currentStatus);
  const [isSubmitted, setIsSubmitted] = useState(false); // Track submission state

  // Update selectedStatus when currentStatus changes
  useEffect(() => {
    setSelectedStatus(currentStatus);
  }, [currentStatus]);

  // Stop event propagation to prevent row click
  const handleDropdownClick = (e: React.MouseEvent) => {
    e.stopPropagation();
  };

  // Handle submission
  const handleSubmit = async (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await handleApprovalToggle(recordId, selectedStatus);
      setIsSubmitted(true); // Hide dropdown after successful submission
    } catch (error) {
      console.error("Error submitting status:", error);
    }
  };

  if (!can_hr_mark_attendance || isSubmitted) {
    return (
      <div className="flex items-center gap-2" onClick={handleDropdownClick}>
        <span className="text-sm text-gray-600">{selectedStatus}</span>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2" onClick={handleDropdownClick}>
      <div className="relative inline-block">
        <select
          value={selectedStatus}
          onChange={(e) => {
            e.stopPropagation();
            setSelectedStatus(e.target.value);
          }}
          disabled={statusMap.length === 0}
          className={`p-1 border border-gray-400 rounded text-sm ${statusMap.length > 0 ? "bg-white" : "bg-gray-200 cursor-not-allowed"
            }`}
        >
          {statusMap.length === 0 ? (
            <option value={currentStatus}>{currentStatus}</option>
          ) : (
            statusMap.map((status) => (
              <option key={status.code} value={status.name}>
                {status.name}
              </option>
            ))
          )}
        </select>
        <button
          onClick={handleSubmit}
          className="ml-2 bg-blue-500 hover:bg-blue-600 text-white text-xs py-1 px-2 rounded"
        >
          Submit
        </button>
      </div>
    </div>
  );
};

const AttendanceLanding: React.FC = () => {
  const { data: session, status: sessionStatus } = useSession();
  const router = useRouter();
  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>([]);
  const [employeeData, setEmployeeData] = useState<EmployeeData | null>(null);
  const [sortField, setSortField] = useState<SortField>("date");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [isCheckedIn, setIsCheckedIn] = useState(false);
  const [hasCompletedDay, setHasCompletedDay] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isDataLoading, setIsDataLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [modalMessage, setModalMessage] = useState("");
  const [isApprovingAttendance, setIsApprovingAttendance] = useState(false);
  const [isAnimationReady, setIsAnimationReady] = useState(false);
  const [statusMap, setStatusMap] = useState<Status[]>([]);

  const BASE_URL = "http://69.62.85.16:8000/";

  // Preload Lottie JSON
  useEffect(() => {
    const preload = new Image();
    preload.src = "/animations/loading-spinner.json";
    preload.onload = () => setIsAnimationReady(true);
    preload.onerror = () => setIsAnimationReady(true);
  }, []);

  // Fetch status map
  useEffect(() => {
    const fetchStatusMap = async () => {
      try {
        setIsDataLoading(true);
        const response = await fetch(`${BASE_URL}attendance/statuses`, {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${session?.accessToken}`,
          },
        });
        const data = await response.json();
        if (data.success && data.code === 200) {
          setStatusMap(data.data);
        } else {
          console.error("Failed to fetch status map:", data.message);
        }
      } catch (error) {
        console.error("Error fetching status map:", error);
      }
    };

    if (sessionStatus === "authenticated" && session) {
      fetchStatusMap();
    }
  }, [session, sessionStatus]);

  const getInitials = (name: string): string => {
    return name
      .split(" ")
      .map((word) => word.charAt(0))
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const fetchEmployeeData = async () => {
    if (sessionStatus === "loading" || !session) return;

    const token = session.accessToken;
    try {
      const response = await fetch(`${BASE_URL}employee/me`, {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });
      const data = await response.json();
      if (data.success && data.code === 200) {
        setEmployeeData(data.data);
      }
    } catch (error) {
      console.error("Error fetching employee data:", error);
    }
  };

  const fetchAttendanceStatus = async () => {
    if (sessionStatus === "loading" || !session) return;

    const token = session.accessToken;
    try {
      const response = await fetch(`${BASE_URL}attendance/checkin/status`, {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });
      const data = await response.json();

      if (data.success === false && data.code === 400) {
        setIsCheckedIn(data.data.checked_in);
      } else if (data.success === true && data.code === 200) {
        setIsCheckedIn(data.data.checked_in);
      }
    } catch (error) {
      console.error("Error fetching attendance status:", error);
    }
  };

  const checkTodayAttendanceCompletion = () => {
    if (!employeeData || !attendanceRecords.length) return;

    const today = new Date().toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "2-digit",
      year: "2-digit",
    });

    const todayRecord = attendanceRecords.find(
      (record) =>
        record.date === today && record.employee_id === employeeData.employee_id
    );

    if (todayRecord && todayRecord.clock_out !== "Not marked") {
      setHasCompletedDay(true);
    } else {
      setHasCompletedDay(false);
    }
  };

  const fetchAttendanceDetails = async () => {
    if (sessionStatus === "loading" || !session || statusMap.length === 0) return;

    const token = session.accessToken;
    setIsLoading(true);
    try {
      const currentDate = new Date();
      const year = currentDate.getFullYear();
      const month = currentDate.getMonth() + 1;

      const response = await fetch(
        `${BASE_URL}attendance/details?year=${year}&month=${month}`,
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        }
      );
      const data = await response.json();
      if (data.success && data.code === 200) {
        const records = data.data.records.map((record: AttendanceDetail) => ({
          id: record.id,
          date: new Date(record.created_at).toLocaleDateString("en-GB", {
            day: "2-digit",
            month: "2-digit",
            year: "2-digit",
          }),
          employee_name: record.employee_name || `Employee ${record.employee_id}`,
          employee_id: record.employee_id,
          clock_in: new Date(record.checkin.time).toLocaleTimeString("en-US", {
            hour: "2-digit",
            minute: "2-digit",
            hour12: true,
          }),
          clock_out: record.checkout.time
            ? new Date(record.checkout.time).toLocaleTimeString("en-US", {
              hour: "2-digit",
              minute: "2-digit",
              hour12: true,
            })
            : "Not marked",
          working_hours: record.work_hours || "0:00",
          apply_waiver: record.checkout.time
            ? "Apply Waiver"
            : "Forget to mark evening attendance",
          status:
            statusMap.find((s) => s.code === Number(record.status))?.name ||
            "pending",
          can_hr_mark_attendance: record.can_hr_mark_attendance || false,
        }));
        setAttendanceRecords(records);
      }
    } catch (error) {
      console.error("Error fetching attendance details:", error);
    } finally {
      setIsLoading(false);
      setIsDataLoading(false);
    }
  };

  const approveAttendance = async (
    attendanceId: number,
    status: string,
    remarks: string = ""
  ) => {
    if (sessionStatus === "loading" || !session) return;

    const token = session.accessToken;
    setIsApprovingAttendance(true);

    try {
      const statusNumber = statusMap.find((s) => s.name === status)?.code || 1;

      const approveResponse = await fetch(
        `${BASE_URL}attendance/approve/${attendanceId}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            status: statusNumber,
            remarks: remarks,
          }),
        }
      );

      const approveData = await approveResponse.json();
      if (approveResponse.ok && approveData.success) {
        setAttendanceRecords((prevRecords) =>
          prevRecords.map((record) =>
            record.id === attendanceId ? { ...record, status } : record
          )
        );
        setModalMessage(`Attendance ${status} successfully!`);
        setShowModal(true);
        setTimeout(() => setShowModal(false), 3000);
      } else {
        throw new Error(approveData.message || "Failed to update attendance status");
      }
    } catch (error) {
      console.error("Error approving attendance:", error);
      const errorMessage =
        error instanceof Error
          ? error.message
          : "Error updating attendance status";
      setModalMessage(errorMessage);
      setShowModal(true);
      setTimeout(() => setShowModal(false), 3000);
      throw error; // Re-throw to handle in StatusDropdown
    } finally {
      setIsApprovingAttendance(false);
    }
  };

  useEffect(() => {
    if (sessionStatus === "authenticated" && session) {
      fetchEmployeeData();
      fetchAttendanceStatus();
    }
  }, [session, sessionStatus]);

  useEffect(() => {
    if (employeeData && sessionStatus === "authenticated" && session && statusMap.length > 0) {
      fetchAttendanceDetails();
    }
  }, [employeeData, session, sessionStatus, statusMap]);

  useEffect(() => {
    checkTodayAttendanceCompletion();
  }, [attendanceRecords, employeeData]);

  const getCurrentLocation = (): Promise<{ latitude: number; longitude: number }> => {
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
          console.warn("Location access denied, using default coordinates:", error);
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

  const handleCheckIn = async () => {
    if (sessionStatus === "loading" || !session) {
      setModalMessage("Please wait or log in.");
      setShowModal(true);
      setTimeout(() => setShowModal(false), 3000);
      return;
    }

    const token = session.accessToken;
    setIsLoading(true);

    try {
      const location = await getCurrentLocation();

      const response = await fetch(`${BASE_URL}attendance/checkin`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          latitude: location.latitude,
          longitude: location.longitude,
        }),
      });

      if (!response.ok) {
        if (response.status === 401) {
          throw new Error("Unauthorized: Please log in again");
        }
        throw new Error("Failed to mark attendance");
      }

      const data = await response.json();
      if (data.success && data.code === 200) {
        setIsCheckedIn(true);
        setModalMessage("Check-in successful!");
        setShowModal(true);
        setTimeout(() => setShowModal(false), 3000);
        await fetchAttendanceStatus();
        await fetchAttendanceDetails();
      } else {
        throw new Error(data.message || "Failed to mark attendance");
      }
    } catch (error) {
      console.error("Check-in error:", error);
      const errorMessage =
        error instanceof Error ? error.message : "Error marking attendance";
      setModalMessage(errorMessage);
      setShowModal(true);
      setTimeout(() => setShowModal(false), 3000);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCheckOut = async () => {
    if (sessionStatus === "loading" || !session) {
      setModalMessage("Please wait or log in.");
      setShowModal(true);
      setTimeout(() => setShowModal(false), 3000);
      return;
    }

    const token = session.accessToken;
    setIsLoading(true);

    try {
      const location = await getCurrentLocation();

      const response = await fetch(`${BASE_URL}attendance/checkout`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          latitude: location.latitude,
          longitude: location.longitude,
        }),
      });

      if (!response.ok) {
        if (response.status === 401) {
          throw new Error("Unauthorized: Please log in again");
        }
        throw new Error("Failed to mark check-out");
      }

      const data = await response.json();
      if (data.success && data.code === 200) {
        setIsCheckedIn(false);
        setModalMessage("Check-out successful!");
        setShowModal(true);
        setTimeout(() => setShowModal(false), 3000);
        await fetchAttendanceStatus();
        await fetchAttendanceDetails();
      } else {
        throw new Error(data.message || "Failed to mark check-out");
      }
    } catch (error) {
      console.error("Check-out error:", error);
      const errorMessage =
        error instanceof Error ? error.message : "Error marking check-out";
      setModalMessage(errorMessage);
      setShowModal(true);
      setTimeout(() => setShowModal(false), 3000);
    } finally {
      setIsLoading(false);
    }
  };


  const handleAttendanceClick = () => {
    if (hasCompletedDay) return;
    // return (
    //     <div className="relative bg-white min-h-screen mx-[-17px]" style={{ fontFamily: "Poppins, sans-serif" }}>
    //         {/* Header */}
    //         <div className="flex justify-between items-center mb-2 px-4">
    //             <div className="flex items-center">
    //                 <select className="pr-6 text-2xl font-medium bg-transparent border-none outline-none cursor-pointer text-black">
    //                     <option>Attendance Record</option>
    //                     <option>Attendance Status</option>
    //                 </select>
    //                 {/* <svg className="w-4 h-4 ml-2 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    //                     <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
    //                 </svg> */}
    //             </div>
    //             <div className="flex item-center space-x-2">
    //                 <button
    //                     onClick={handleAttendanceClick}
    //                     disabled={isLoading || hasCompletedDay}
    //                     className={`px-4 py-1.5 ${hasCompletedDay
    //                         ? "bg-gray-400 cursor-not-allowed"
    //                         : isCheckedIn
    //                             ? "bg-red-500 hover:bg-red-600"
    //                             : "bg-[#F7AC25] hover:bg-[#E8993F]"
    //                         } text-white font-medium text-sm rounded-md flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200`}
    //                 >
    //                     {isLoading ? (
    //                         <>
    //                             <svg
    //                                 className="animate-spin h-4 w-4 text-white"
    //                                 xmlns="http://www.w3.org/2000/svg"
    //                                 fill="none"
    //                                 viewBox="0 0 24 24"
    //                             >
    //                                 <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
    //                                 <path
    //                                     className="opacity-75"
    //                                     fill="currentColor"
    //                                     d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
    //                                 ></path>
    //                             </svg>
    //                             Loading...
    //                         </>
    //                     ) : (
    //                         <>
    //                             {hasCompletedDay
    //                                 ? "Day Completed"
    //                                 : isCheckedIn
    //                                     ? "End your day"
    //                                     : "Start your day"}
    //                             <div
    //                                 className={`w-5 h-5 bg-white rounded-full flex items-center justify-center`}
    //                             >
    //                                 <span
    //                                     className={`${hasCompletedDay
    //                                         ? "text-gray-400"
    //                                         : isCheckedIn
    //                                             ? "text-red-500"
    //                                             : "text-[#F7AC25]"
    //                                         } text-xs font-bold`}
    //                                 >
    //                                     {hasCompletedDay ? "✓" : isCheckedIn ? "−" : "+"}
    //                                 </span>
    //                             </div>
    //                         </>
    //                     )}
    //                 </button>
    //                 <button className="px-2 py-1.5 border border-gray-300 rounded-md text-gray-500 hover:bg-gray-200">
    //                     <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
    //                         <path d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z" />
    //                     </svg>
    //                 </button>
    //             </div>
    //         </div>


    if (isCheckedIn) {
      handleCheckOut();
    } else {
      handleCheckIn();
    }
  };

  const handleRowClick = (employeeId: number) => {
    router.push(`/admin/attendance/${employeeId}`);
  };

  const totalPages = Math.ceil(attendanceRecords.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = Math.min(startIndex + itemsPerPage, attendanceRecords.length);
  const currentRecords = attendanceRecords.slice(startIndex, endIndex);

  const handleSort = (field: SortField) => {
    setSortField(field);
  };

  const handleApprovalToggle = async (recordId: number, newStatus: string) => {
    await approveAttendance(recordId, newStatus, "Status updated via dropdown");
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

  if (sessionStatus === "loading") {
    return (
      <div className="relative w-full h-full bg-white">
        <Loader />
      </div>
    );
  }

  if (sessionStatus === "unauthenticated") {
    return (
      <div className="flex items-center justify-center h-screen">
        Please log in.
      </div>
    );
  }

  return (
    <div
      className="relative w-full min-h-screen bg-white"
      style={{ fontFamily: "Poppins, sans-serif" }}
    >
      <link
        rel="preload"
        href="/animations/loading-spinner.json"
        as="fetch"
        crossOrigin="anonymous"
      />

      {(isLoading || isDataLoading) && <Loader />}

      {showModal && (
        <div className="absolute inset-0 bg-white flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-8 max-w-sm w-full mx-4 text-center shadow-lg">
            <div className="mb-4">
              <svg
                className="mx-auto h-12 w-12 text-green-500"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M5 13l4 4L19 7"
                ></path>
              </svg>
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              {modalMessage}
            </h3>
            <div className="w-full bg-gray-200 rounded-full h-1">
              <div
                className="bg-green-500 h-1 rounded-full animate-pulse"
                style={{ width: "100%" }}
              ></div>
            </div>
          </div>
        </div>
      )}

      <div className="flex justify-between items-center mb-2 px-4 pt-4">
        <div className="flex items-center">
          <select className="text-2xl font-medium bg-transparent border-none outline-none cursor-pointer text-black">
            <option>Attendance Record</option>
            <option>Attendance Status</option>
          </select>
          <svg
            className="w-4 h-4 ml-2 text-gray-600"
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
        </div>
        <div className="flex gap-2">
          <button
            onClick={handleAttendanceClick}
            disabled={isLoading || hasCompletedDay}
            className={`px-6 py-2 ${hasCompletedDay
                ? "bg-gray-400 cursor-not-allowed"
                : isCheckedIn
                  ? "bg-red-500 hover:bg-red-600"
                  : "bg-[#F7AC25] hover:bg-[#E8993F]"
              } text-white font-medium text-sm rounded-md flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200`}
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
                Loading...
              </>
            ) : (
              <>
                {hasCompletedDay
                  ? "Day Completed"
                  : isCheckedIn
                    ? "End your day"
                    : "Start your day"}
                <div
                  className={`w-4 h-4 bg-white rounded-full flex items-center justify-center`}
                >
                  <span
                    className={`${hasCompletedDay
                        ? "text-gray-400"
                        : isCheckedIn
                          ? "text-red-500"
                          : "text-[#F7AC25]"
                      } text-xs font-bold`}
                  >
                    {hasCompletedDay ? "✓" : isCheckedIn ? "−" : "+"}
                  </span>
                </div>
              </>
            )}
          </button>
          <button className="p-2 border border-gray-300 rounded-md text-gray-600 hover:bg-gray-100">
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
              <path d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z" />
            </svg>
          </button>
        </div>
      </div>

      <div className="border border-gray-200 p-5 mb-1 mx-4">
        <div className="flex justify-between">
          <div className="flex flex-col">
            <div className="flex items-start gap-3">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center text-xl font-semibold text-blue-800">
                {employeeData ? getInitials(employeeData.name) : "?"}
              </div>
              <div>
                <h4 className="text-xl font-semibold text-[#071c50] mb-1">
                  {employeeData?.name || "Loading..."}
                </h4>
                <p className="text-gray-500 text-base opacity-50">
                  {employeeData?.email || "Loading..."}
                </p>
              </div>
            </div>
            <div className="flex gap-4 mt-5">
              <a href="#" className="text-[#7d9be7] font-semibold text-sm underline">
                Edit
              </a>
              <a href="#" className="text-[#7d9be7] font-semibold text-sm">
                {employeeData?.employee_code || "Loading..."}
              </a>
            </div>
          </div>

          <div className="w-px bg-[#e5edf9] mx-20"></div>

          <div className="flex flex-col text-[#071c50]">
            <h4 className="text-base font-semibold mb-4">Current Status</h4>
            <div className="space-y-4">
              <div className="flex items-center gap-8">
                <span className="text-sm font-normal w-24">Role</span>
                <span className="text-sm font-semibold bg-gray-100 px-3 py-1 rounded-lg">
                  {employeeData?.role || "Loading..."}
                </span>
              </div>
              <div className="flex items-center gap-8">
                <span className="text-sm font-normal w-24">Team</span>
                <div className="flex items-center gap-2 bg-gray-100 px-3 py-1 rounded-lg">
                  <span className="text-sm font-semibold">
                    {employeeData?.team || "No Team Assigned"}
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-8">
                <span className="text-sm font-normal w-24">Date</span>
                <span className="text-sm font-light bg-gray-100 px-3 py-1 rounded-lg">
                  📅{" "}
                  {new Date().toLocaleDateString("en-GB", {
                    day: "2-digit",
                    month: "2-digit",
                    year: "2-digit",
                  })}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="border border-gray-200 mx-4">
        {isDataLoading ? (
          <div className="flex justify-center items-center h-40">
            <Lottie
              animationData={loadingSpinner}
              play
              loop
              style={{ width: 100, height: 100 }}
            />
          </div>
        ) : (
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-gray-100">
                <th className="w-8 px-4 py-3 text-left border-b border-gray-200">
                  <svg
                    className="w-3 h-3 text-gray-600"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path d="M3 4a1 1 0 011-1h12a1 1 0 011 1v2a1 1 0 01-.293.707L12 11.414V15a1 1 0 01-.293.707l-2 2A1 1 0 018 17v-5.586L3.293 6.707A1 1 0 013 6V4z" />
                  </svg>
                </th>
                <th
                  className="px-4 py-3 text-left text-sm font-normal text-gray-700 cursor-pointer hover:bg-gray-200 border-b border-gray-200"
                  onClick={() => handleSort("date")}
                >
                  <div className="flex items-center gap-1">
                    <span>Date</span>
                    <span className="text-gray-400">↕</span>
                  </div>
                </th>
                <th
                  className="px-4 py-3 text-left text-sm font-normal text-gray-700 cursor-pointer hover:bg-gray-200 border-b border-gray-200"
                  onClick={() => handleSort("employee_name")}
                >
                  <div className="flex items-center gap-1">
                    <span>Employee Name</span>
                    <span className="text-gray-400">↕</span>
                  </div>
                </th>
                <th
                  className="px-4 py-3 text-left text-sm font-normal text-gray-700 cursor-pointer hover:bg-gray-200 border-b border-gray-200"
                  onClick={() => handleSort("clock_in")}
                >
                  <div className="flex items-center gap-1">
                    <span>Clock In</span>
                    <span className="text-gray-400">↕</span>
                  </div>
                </th>
                <th
                  className="px-4 py-3 text-left text-sm font-normal text-gray-700 cursor-pointer hover:bg-gray-200 border-b border-gray-200"
                  onClick={() => handleSort("clock_out")}
                >
                  <div className="flex items-center gap-1">
                    <span>Clock Out</span>
                    <span className="text-gray-400">↕</span>
                  </div>
                </th>
                <th
                  className="px-4 py-3 text-left text-sm font-normal text-gray-700 cursor-pointer hover:bg-gray-200 border-b border-gray-200"
                  onClick={() => handleSort("working_hours")}
                >
                  <div className="flex items-center gap-1">
                    <span>Working Hours</span>
                    <span className="text-gray-400">↕</span>
                  </div>
                </th>
                <th
                  className="px-4 py-3 text-left text-sm font-normal text-gray-700 cursor-pointer hover:bg-gray-200 border-b border-gray-200"
                  onClick={() => handleSort("apply_waiver")}
                >
                  <div className="flex items-center gap-1">
                    <span>Apply Waiver</span>
                    <span className="text-gray-400">↕</span>
                  </div>
                </th>
                <th className="px-4 py-3 text-left text-sm font-normal text-gray-700 border-b border-gray-200">
                  Approval Status
                </th>
                <th className="w-8 px-4 py-3 text-left border-b border-gray-200">
                  <svg
                    className="w-3 h-3 text-gray-600"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path
                      fillRule="evenodd"
                      d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z"
                      clipRule="evenodd"
                    />
                  </svg>
                </th>
              </tr>
            </thead>
            <tbody>
              {currentRecords.map((record, index) => (
                <tr
                  key={record.id}
                  className={`border-b border-gray-200 hover:bg-gray-50 h-11 cursor-pointer ${index === 1 ? "bg-blue-50 border-blue-200" : ""
                    }`}
                  onClick={() => handleRowClick(record.employee_id)}
                >
                  <td className="px-4 py-3"></td>
                  <td className="px-4 py-3 text-sm text-gray-600">{record.date}</td>
                  <td className="px-4 py-3 text-sm text-blue-600">
                    {record.employee_name}
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-600">
                    {record.clock_in}
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-600">
                    {record.clock_out}
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-600">
                    {record.working_hours}
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-600">
                    {record.apply_waiver}
                  </td>
                  <td className="px-4 py-3">
                    <StatusDropdown
                      recordId={record.id}
                      currentStatus={record.status}
                      can_hr_mark_attendance={record.can_hr_mark_attendance}
                      handleApprovalToggle={handleApprovalToggle}
                      statusMap={statusMap}
                    />
                  </td>
                  <td className="px-4 py-3"></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {!isDataLoading && (
          <div className="flex justify-between items-center p-4 bg-white">
            <div className="text-sm text-gray-600">
              Showing results {startIndex + 1}-{endIndex} of {attendanceRecords.length}{" "}
              entries
            </div>
            <div className="flex items-center gap-2">
              <select
                value={itemsPerPage}
                onChange={(e) => setItemsPerPage(Number(e.target.value))}
                className="px-2 py-2 bg-[#F4F8FB] border-none rounded-md text-sm outline-none"
              >
                <option value={10}>10</option>
                <option value={20}>20</option>
              </select>
              <button
                onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                disabled={currentPage === 1}
                className="px-5 py-2 bg-[#F4F8FB] text-sm rounded-md border-none outline-none disabled:opacity-50"
              >
                Previous
              </button>
              <button
                onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                disabled={currentPage === totalPages}
                className="px-5 py-2 bg-[#F4F8FB] text-sm rounded-md border-none outline-none disabled:opacity-50"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AttendanceLanding;