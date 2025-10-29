"use client";
import React, { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Loader from "@/components/Loader/loader";

const BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://31.97.62.78:8000/";

interface AttendanceRecord {
  id: number;
  employee_id: number;
  checkin: {
    time: string;
    latitude: number;
    logitude: number;
  };
  checkout: {
    time: string;
    latitude: number;
    logitude: number;
  };
  work_hours: string;
  created_at: string;
}

interface Employee {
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

interface ApiResponse<T> {
  code: number;
  message: string;
  data: T;
  success: boolean;
}

interface AttendanceResponse {
  page: number;
  page_size: number;
  total_count: number;
  total_records: number;
  total_pages: number;
  records: AttendanceRecord[];
}

const AttendanceRecordPage: React.FC = () => {
  const router = useRouter();
  const { data: session, status } = useSession();
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [attendanceData, setAttendanceData] = useState<AttendanceRecord[]>([]);
  const [employee, setEmployee] = useState<Employee | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [dataLoaded, setDataLoaded] = useState(false);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [totalRecords, setTotalRecords] = useState(0);
  const [isCheckedIn, setIsCheckedIn] = useState(false);
  const [hasCompletedDay, setHasCompletedDay] = useState(false);
  const [isAttendanceLoading, setIsAttendanceLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [modalMessage, setModalMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isDataLoading, setIsDataLoading] = useState(true);
  const formatDateForURL = (isoString: string) => {
    return new Date(isoString).toISOString().split("T")[0]; // Returns YYYY-MM-DD
  };
  const handleRowClick = (created_at: string) => {
    const formattedDate = formatDateForURL(created_at);

    // Use employee ID from the employee data (if available) or remove /user/[employeeId] if not needed
    const employeeId = employee?.employee_id || "test";
    router.push(`/employee/attendance/user/${employeeId}/${formattedDate}`);
  };

  // Format time from ISO string to readable format
  const formatTime = (isoString: string) => {
    return new Date(isoString).toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  };

  // Format date from ISO string
  const formatDate = (isoString: string) => {
    return new Date(isoString).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "2-digit",
      year: "2-digit",
    });
  };

  // Fetch attendance status (check-in status)
  const fetchAttendanceStatus = async () => {
    setIsLoading(true);
    try {
      const response = await fetch(`${BASE_URL}/attendance/checkin/status`, {
        headers: {
          Authorization: `Bearer ${session?.accessToken}`,
          "Content-Type": "application/json",
        },
      });

      const result = await response.json();

      // Handle both success and error responses for check-in status
      if (result.success === false && result.code === 400) {
        setIsCheckedIn(result.data.checked_in);
      } else if (result.success === true && result.code === 200) {
        setIsCheckedIn(result.data.checked_in);
      }
    } catch (err) {
      console.error("Error fetching attendance status:", err);
    } finally {
      setIsLoading(false); // ✅ hide loader
    }
  };

  // Check if user has completed both check-in and check-out for today
  const checkTodayAttendanceCompletion = () => {
    if (
      !employee ||
      !attendanceData ||
      !Array.isArray(attendanceData) ||
      attendanceData.length === 0
    )
      return;

    const today = new Date().toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "2-digit",
      year: "2-digit",
    });

    const todayRecord = attendanceData.find((record) => {
      const recordDate = new Date(record.created_at).toLocaleDateString(
        "en-GB",
        {
          day: "2-digit",
          month: "2-digit",
          year: "2-digit",
        }
      );
      return (
        recordDate === today && record.employee_id === employee.employee_id
      );
    });

    if (todayRecord && todayRecord.checkout.time) {
      setHasCompletedDay(true);
    } else {
      setHasCompletedDay(false);
    }
  };

  // Get current location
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

  // Handle check-in
  const handleCheckIn = async () => {
    if (status === "loading" || !session) {
      setModalMessage("Please wait or log in.");
      setShowModal(true);
      setTimeout(() => setShowModal(false), 3000);
      return;
    }

    setIsAttendanceLoading(true);

    try {
      const location = await getCurrentLocation();

      const response = await fetch(`${BASE_URL}/attendance/checkin`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.accessToken}`,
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
        // Refresh data after successful check-in
        await Promise.all([fetchAttendanceStatus(), fetchAttendanceData()]);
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
      setIsAttendanceLoading(false);
    }
  };

  // Handle check-out
  const handleCheckOut = async () => {
    if (status === "loading" || !session) {
      setModalMessage("Please wait or log in.");
      setShowModal(true);
      setTimeout(() => setShowModal(false), 3000);
      return;
    }

    setIsAttendanceLoading(true);

    try {
      const location = await getCurrentLocation();

      const response = await fetch(`${BASE_URL}/attendance/checkout`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.accessToken}`,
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
        // Refresh data after successful check-out
        await Promise.all([fetchAttendanceStatus(), fetchAttendanceData()]);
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
      setIsAttendanceLoading(false);
    }
  };

  // Handle attendance button click
  const handleAttendanceClick = () => {
    if (hasCompletedDay) return; // Don't allow any action if day is completed

    if (isCheckedIn) {
      handleCheckOut();
    } else {
      handleCheckIn();
    }
  };

  // Fetch employee data
  const fetchEmployeeData = async () => {
    setIsLoading(true);
    try {
      const response = await fetch(`${BASE_URL}/employee/me`, {
        headers: {
          Authorization: `Bearer ${session?.accessToken}`,
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        throw new Error("Failed to fetch employee data");
      }

      const result: ApiResponse<Employee> = await response.json();
      if (result.success) {
        setEmployee(result.data);
      } else {
        throw new Error(result.message);
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to fetch employee data"
      );
      console.error("Error fetching employee data:", err);
    } finally {
      setIsLoading(false); // ✅ hide loader
    }
  };

  // Fetch attendance data
  const fetchAttendanceData = async () => {
    setIsLoading(true);
    try {
      const response = await fetch(
        `${BASE_URL}/attendance/details?year=${selectedYear}&month=${selectedMonth}&page=${currentPage}&page_size=${itemsPerPage}`,
        {
          headers: {
            Authorization: `Bearer ${session?.accessToken}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (!response.ok) {
        throw new Error("Failed to fetch attendance data");
      }

      const result: ApiResponse<AttendanceResponse> = await response.json();
      if (result.success) {
        setAttendanceData(result.data.records);
        setTotalRecords(result.data.total_records);
      } else {
        throw new Error(result.message);
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to fetch attendance data"
      );
      console.error("Error fetching attendance data:", err);
    } finally {
      setIsLoading(false); // ✅ hide loader
    }
  };

  // Convert work_hours to readable format
  const formatWorkHours = (workHours: string) => {
    // Parse the time string like "0:00:19.359443"
    const parts = workHours.split(":");
    if (parts.length >= 2) {
      const hours = parseInt(parts[0]);
      const minutes = parseInt(parts[1]);
      if (hours === 0 && minutes === 0) {
        return "00:00 Hours";
      }
      return `${hours}:${minutes.toString().padStart(2, "0")} Hours`;
    }
    return workHours;
  };

  // Initial data loading
  useEffect(() => {
    if (status === "authenticated" && session?.accessToken) {
      setLoading(true);
      setError(null);
      Promise.all([
        fetchEmployeeData(),
        fetchAttendanceData(),
        fetchAttendanceStatus(),
      ])
        .then(() => setDataLoaded(true))
        .catch((err) => {
          console.error("Error loading data:", err);
          setError("Failed to load data");
        })
        .finally(() => {
          setLoading(false);
          setIsDataLoading(false); // ✅ hide loader after initial load
        });
    } else if (status === "unauthenticated") {
      setLoading(false);
      setIsDataLoading(false); // ✅ also stop loader for unauthenticated
    }
  }, [status, session]);

  // Check attendance completion when records or employee data changes
  useEffect(() => {
    checkTodayAttendanceCompletion();
  }, [attendanceData, employee]);

  // Refetch attendance when pagination or filters change
  useEffect(() => {
    if (status === "authenticated" && session?.accessToken && dataLoaded) {
      fetchAttendanceData();
    }
  }, [currentPage, itemsPerPage, selectedYear, selectedMonth, dataLoaded]);

  if (status === "loading" || loading) {
    return (
      <div className="container mx-auto bg-white dark:bg-gray-900 min-h-screen flex items-center justify-center">
        <Loader isLoading={true} />
      </div>
    );
  }

  if (status === "unauthenticated") {
    return (
      <div className="container mx-auto bg-white dark:bg-gray-900 min-h-screen flex items-center justify-center">
        <div className="text-lg">
          Please sign in to view attendance records.
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto bg-white dark:bg-gray-900 min-h-screen flex items-center justify-center">
        <div className="text-lg text-red-600">Error: {error}</div>
      </div>
    );
  }

  const startEntry = (currentPage - 1) * itemsPerPage + 1;
  const endEntry = Math.min(currentPage * itemsPerPage, totalRecords);

  return (
    <div className="container mx-auto bg-white dark:bg-gray-900 min-h-screen">
      {/* Header */}
      <link
        rel="preload"
        href="/animations/loading-spinner.json"
        as="fetch"
        crossOrigin="anonymous"
      />

      <Loader isLoading={isLoading || isDataLoading} />
      <div className="flex justify-between items-center mb-1 mt-[-6px]">
        <div className="flex items-center space-x-2">
          <select className="text-xl font-medium bg-transparent border-none outline-none appearance-none cursor-pointer text-black">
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
        <div className="flex space-x-1">
          <button
            onClick={handleAttendanceClick}
            disabled={isAttendanceLoading || hasCompletedDay}
            className={`px-2 py-0.5 gap-1 ${
              hasCompletedDay
                ? "bg-gray-400 cursor-not-allowed"
                : isCheckedIn
                  ? "bg-red-500 hover:bg-red-600 border border-red-500"
                  : "bg-[#F7AC25] hover:bg-[#E8993F] border border-[#F7AC25]"
            }font-medium rounded-[3px] flex items-center text-xs text-white
    disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200`}
          >
            {isAttendanceLoading ? (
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
                  {hasCompletedDay
                    ? "Day Completed"
                    : isCheckedIn
                      ? "End your day"
                      : "Start your day"}
                </span>
                <div
                  className={`bg-white text-[8px] w-2.5 h-2.5 flex items-center justify-center rounded`}
                >
                  <span
                    className={`${
                      hasCompletedDay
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
          <div className="relative main-menu">
            <button className="px-1.5 py-1 flex bg-[#FAFAFA] items-center justify-center text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 border border-gray-300 dark:border-gray-600 rounded-[3px] hover:bg-gray-100 dark:hover:bg-gray-700">
              <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                <path d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-8 max-w-sm w-full mx-4 text-center">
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

      {/* Profile Section */}
      {employee && (
        <div className="border border-[#e3e3e3]  mb-1 ">
          <div className="flex justify-between px-2">
            {/* Left Profile Section */}
            <div className="flex flex-col py-2">
              <div className="flex items-start gap-3">
                <div className="w-13 h-13 bg-[rgba(100,121,171,0.19)] rounded-full flex items-center justify-center text-xl font-semibold text-[rgba(7, 28, 80, 0.44)] ">
                  {employee.name
                    .split(" ")
                    .map((n) => n[0])
                    .join("")
                    .toUpperCase()}
                </div>
                <div>
                  <h4 className="text-md font-semibold text-[#071C50] mb-2 mt-1">
                    {employee.name}
                  </h4>
                  <p className="text-[rgba(7, 28, 80, 0.5)] text-xs mt-1 ">
                    {employee.email}
                  </p>
                </div>
              </div>
              <div className="flex gap-4 mt-2">
                <a href="#" className="text-[#7d9be7] font-semibold text-sm">
                  Edit
                </a>
                <span className="text-[#7d9be7] font-semibold text-sm">
                  {employee.employee_code}
                </span>
              </div>
            </div>

            {/* Right Profile Section */}
            <div className="flex flex-col text-[#071c50] py-0.5 pl-8 border-l border-[#e5edf9]">
              <h4 className="text-md font-medium mb-0.5">Current Status</h4>

              <div className="space-y-1">
                <div className="grid grid-cols-[120px_1fr] items-center">
                  <span className="text-sm font-normal opacity-50">
                    Designation
                  </span>
                  <span className="text-xs font-medium">{employee.role}</span>
                </div>

                <div className="grid grid-cols-[120px_1fr] items-center">
                  <span className="text-sm font-normal opacity-50">
                    Employee ID
                  </span>
                  <span className="text-xs font-medium">
                    {employee.employee_id}
                  </span>
                </div>

                <div className="grid grid-cols-[120px_1fr] items-center">
                  <span className="text-sm font-normal opacity-50">Date</span>
                  <span className="text-xs font-medium opacity-50">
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
      )}

      {/* Filters */}
      <div className="mb-1 flex gap-1">
        <select
          value={selectedYear}
          onChange={(e) => setSelectedYear(Number(e.target.value))}
          className="border border-gray-300 rounded px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          {Array.from(
            { length: 5 },
            (_, i) => new Date().getFullYear() - i
          ).map((year) => (
            <option key={year} value={year}>
              {year}
            </option>
          ))}
        </select>
        <select
          value={selectedMonth}
          onChange={(e) => setSelectedMonth(Number(e.target.value))}
          className="border border-gray-300 rounded px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          {Array.from({ length: 12 }, (_, i) => i + 1).map((month) => (
            <option key={month} value={month}>
              {new Date(0, month - 1).toLocaleString("en-US", {
                month: "long",
              })}
            </option>
          ))}
        </select>
      </div>

      {/* Attendance Table Section */}
      <div className="border border-[#e3e3e3] ">
        {/* Table */}
        <div className="overflow-x-auto ">
          <table className="w-full [&>thead>tr>th]:py-2 [&>tbody>tr>td]:py-2 ">
            <thead className="bg-[#F4F8FB] dark:bg-gray-700">
              <tr className="bg-gray-100">
                <th className="pl-6   text-right text-xs font-medium text-gray-500 dark:text-gray-300 ">
                  <img
                    src="/images/icon/customize-icon.svg"
                    alt="customize-icon"
                    className="w-3 h-3 "
                  />
                </th>
                <th className="px-2  text-left text-xs font-medium text-gray-500 dark:text-gray-300 ">
                  <div className="flex items-center ">
                    <span>Date</span>
                    <button className="text-gray-400 text-xs  mb-[2px] hover:text-black">
                      <span className="font-medium text-[10px] ml-[1px] ">
                        &#8597;
                      </span>
                    </button>
                  </div>
                </th>
                <th className="px-2  text-left text-xs font-medium text-gray-500 dark:text-gray-300 ">
                  <div className="flex items-center whitespace-pre-line ">
                    <span>Clock In</span>
                    <button className="text-gray-400 text-xs  mb-[2px] hover:text-black">
                      <span className="font-medium text-[10px] ml-[1px] ">
                        &#8597;
                      </span>
                    </button>
                  </div>
                </th>
                <th className="px-2  text-left text-xs font-medium text-gray-500 dark:text-gray-300 ">
                  <div className="flex items-center whitespace-pre-line">
                    <span>Clock Out</span>
                    <button className="text-gray-400 text-xs  mb-[2px]  hover:text-black">
                      <span className="font-medium text-[10px] ml-[1px] ">
                        &#8597;
                      </span>
                    </button>
                  </div>
                </th>
                <th className="px-2  text-left text-xs font-medium text-gray-500 dark:text-gray-300 ">
                  <div className="flex items-center whitespace-pre-line">
                    <span>Working Hours</span>
                    <button className="text-gray-400 text-xs mb-[2px] hover:text-black">
                      <span className="font-medium text-[10px] ml-[1px] ">
                        &#8597;
                      </span>
                    </button>
                  </div>
                </th>
                <th className="px-2  text-left text-xs font-medium text-gray-500 dark:text-gray-300 ">
                  <div className="flex items-center whitespace-pre-line">
                    <span>Location</span>
                    <button className="text-gray-400 text-xs  mb-[2px] hover:text-black">
                      <span className="font-medium text-[10px] ml-[1px] ">
                        &#8597;
                      </span>
                    </button>
                  </div>
                </th>
                <th className="px-2  text-left text-xs font-medium text-gray-500 dark:text-gray-300 ">
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="bg-white">
              {attendanceData && attendanceData.length > 0 ? (
                attendanceData.map((record) => (
                  <tr
                    key={record.id}
                    onClick={() => handleRowClick(record.created_at)}
                    className="border-b border-gray-100 hover:bg-gray-50 cursor-pointer"
                  >
                    <td className="pl-2 "></td>
                    <td className="px-2 text-sm text-gray-600">
                      {formatDate(record.created_at)}
                    </td>
                    <td className="px-2 text-sm text-gray-600">
                      {formatTime(record.checkin.time)}
                    </td>
                    <td className="px-2 text-sm text-gray-600">
                      {record.checkout.time
                        ? formatTime(record.checkout.time)
                        : "Not marked"}
                    </td>
                    <td className="px-2 text-sm text-gray-600">
                      {formatWorkHours(record.work_hours)}
                    </td>
                    <td className="px-2 text-sm text-gray-600">
                      <span className="text-sm rounded">
                        {record.checkin.latitude.toFixed(4)},{" "}
                        {record.checkin.logitude.toFixed(4)}
                      </span>
                    </td>
                    <td className="px-2 text-sm text-gray-600">
                      <span
                        className={`inline-flex px-3 py-1 text-xs font-medium rounded-full ${
                          record.checkout.time
                            ? "bg-green-100 text-green-800"
                            : "bg-yellow-100 text-yellow-800"
                        }`}
                      >
                        {record.checkout.time ? "Complete" : "Incomplete"}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={6}
                    className="py-8 px-6 text-center text-gray-500"
                  >
                    No attendance records found for the selected period.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between px-4 py-2 bg-white  dark:text-white text-xs gap-4">
          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            <div className="text-[#5C5C5C] font-thin text-xs">
              Showing
              {attendanceData && attendanceData.length > 0 ? startEntry : 0}-
              {endEntry} of {totalRecords} Entries
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-[#5C5C5C] dark:text-[#5C5C5C] font-light pl-3">
                Entries per page:
              </span>
              <select
                value={itemsPerPage}
                onChange={(e) => {
                  setItemsPerPage(Number(e.target.value));
                  setCurrentPage(1);
                }}
                className="flex items-center gap-1 px-2 py-0.5 border border-[#e3e3e3] rounded hover:bg-gray-50 dark:hover:bg-gray-700 dark:border-[#e5e5e5] transition-colors duration-200 "
              >
                <option value={10}>10</option>
                <option value={20}>20</option>
                <option value={50}>50</option>
              </select>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
              className="px-3 py-1 border border-[#e3e3e3] rounded hover:bg-gray-100 dark:hover:bg-gray-700 dark:border-[#e5e5e5] disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
              disabled={currentPage === 1}
            >
              Previous
            </button>
            <span className="px-3 py-1 text-sm text-gray-600">
              Page {currentPage}
            </span>
            <button
              onClick={() => setCurrentPage(currentPage + 1)}
              className="px-3 py-1 border border-[#e3e3e3] rounded hover:bg-gray-100 dark:hover:bg-gray-700 dark:border-[#e5e5e5] disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
              disabled={!attendanceData || endEntry >= totalRecords}
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AttendanceRecordPage;
