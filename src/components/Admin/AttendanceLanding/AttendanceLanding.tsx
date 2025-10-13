"use client";
import React, { useState, useEffect, useMemo, useCallback } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Loader from "@/components/Loader/loader";
import {
  useAttendance,
  useAttendanceStatus,
  useCheckIn,
  useCheckOut,
} from "@/hooks/useAttendanceInfo";

interface AttendanceRecord {
  id: number;
  date: string;
  employee_name: string;
  employee_id: number;
  clock_in: string;
  clock_out: string;
  working_hours: string;
  apply_waiver: string;
  status: "approved" | "rejected" | "pending";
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
  | "apply_waiver"
  | "status";
type SortDirection = "asc" | "desc";
const AttendanceStatus: React.FC = () => {
  const { data: session, status: sessionStatus } = useSession();
  const router = useRouter();

  const [sortField, setSortField] = useState<SortField>("date");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  // const [isCheckedIn, setIsCheckedIn] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [hasCompletedDay, setHasCompletedDay] = useState(false);

  const [showModal, setShowModal] = useState(false);
  const [modalMessage, setModalMessage] = useState("");
  const [approvalStatuses, setApprovalStatuses] = useState<ApprovalStatus[]>(
    []
  );
  const [selectedStatuses, setSelectedStatuses] = useState<{
    [key: number]: number;
  }>({});
  const [remarks, setRemarks] = useState<{ [key: number]: string }>({});
  const [isAnimationReady, setIsAnimationReady] = useState(false);
  const [sortDirection, setSortDirection] = useState<SortDirection>("asc");

  const [modalColumns, setModalColumns] = useState<SortField[] | null>(null);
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
    "apply_waiver",
    "status",
  ]);
  const [showColumnModal, setShowColumnModal] = useState(false);
  const [tempColumns, setTempColumns] = useState<SortField[]>([]);
  const BASE_URL = "http://69.62.85.16:8000";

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

  // Preload Lottie JSON
  useEffect(() => {
    const preload = new Image();
    preload.src = "/animations/loading-spinner.json";
    preload.onload = () => setIsAnimationReady(true);
    preload.onerror = () => setIsAnimationReady(true);
  }, []);

  // Fetch approval statuses
  const fetchApprovalStatuses = async () => {
    if (sessionStatus === "loading" || !session) return;

    const token = session.accessToken;
    setIsLoading(true);
    try {
      const response = await fetch(`${BASE_URL}/attendance/statuses`, {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });
      const data = await response.json();
      if (data && Array.isArray(data)) {
        setApprovalStatuses(data);
      }
    } catch (error) {
      console.error("Error fetching approval statuses:", error);
    } finally {
      setIsLoading(false);
    }
  };

  // Fetch attendance status
  // const fetchAttendanceStatus = async () => {
  //   if (sessionStatus === "loading" || !session) return;

  //   const token = session.accessToken;
  //   setIsLoading(true);
  //   try {
  //     const response = await fetch(`${BASE_URL}/attendance/checkin/status`, {
  //       headers: {
  //         "Content-Type": "application/json",
  //         Authorization: `Bearer ${token}`,
  //       },
  //     });
  //     const data = await response.json();
  //     // The API may return success:true (200) or success:false (400) with
  //     // the checked_in flag inside data. Handle both cases to reliably set
  //     // the local checked-in state (mirrors UserAttendance implementation).
  //     if (data && data.data && typeof data.data.checked_in !== "undefined") {
  //       setIsCheckedIn(Boolean(data.data.checked_in));
  //     }
  //   } catch (error) {
  //     console.error("Error fetching attendance status:", error);
  //   } finally {
  //     setIsLoading(false);
  //   }
  // };
  // Remove this line - you don't need it anymore
  // const [isCheckedIn, setIsCheckedIn] = useState(false);

  // Your hook already provides the checked in status
  const {
    data: attendanceStatus,
    refetch: refetchAttendanceStatus,
    isLoading: isAttendanceStatusLoading,
  } = useAttendanceStatus();
  const isCheckedIn = Boolean(attendanceStatus?.data?.checked_in);
  const {
    data: attendanceRecords = [],
    refetch,
    isLoading: isAttendanceloading,
  } = useAttendance();

  // Fetch attendance details

  // Handle approval submission
  const handleApproveAttendance = async (attendanceId: number) => {
    if (sessionStatus === "loading" || !session) {
      setModalMessage("Please wait or log in.");
      setShowModal(true);

      return;
    }

    const token = session.accessToken;
    const selectedStatus = selectedStatuses[attendanceId];
    const remark = remarks[attendanceId] || "";
    setIsLoading(true);

    try {
      const response = await fetch(
        `${BASE_URL}attendance/approve/${attendanceId}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            status: selectedStatus,
            remarks: remark,
          }),
        }
      );

      if (!response.ok) {
        throw new Error("Failed to approve attendance");
      }

      const data = await response.json();
      if (data.success && data.code === 200) {
        setModalMessage("Attendance approved successfully");
        setShowModal(true);
        setTimeout(() => setShowModal(false), 3000);
        await refetch();
      } else {
        throw new Error(data.message || "Failed to approve attendance");
      }
    } catch (error) {
      console.error("Approval error:", error);
      const errorMessage =
        error instanceof Error ? error.message : "Error approving attendance";
      setModalMessage(errorMessage);
      setShowModal(true);
      setTimeout(() => setShowModal(false), 3000);
    } finally {
      setIsLoading(false);
    }
  };

  // Initial data loading
  useEffect(() => {
    if (sessionStatus === "authenticated" && session) {
      fetchApprovalStatuses();
    }
  }, [session, sessionStatus]);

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

  // const handleCheckIn = async () => {
  //   if (sessionStatus === "loading" || !session) {
  //     setModalMessage("Please wait or log in.");
  //     setShowModal(true);
  //     setTimeout(() => setShowModal(false), 3000);
  //     return;
  //   }

  //   const token = session.accessToken;
  //   setIsLoading(true);

  //   try {
  //     const location = await getCurrentLocation();

  //     const response = await fetch(`${BASE_URL}/attendance/checkin`, {
  //       method: "POST",
  //       headers: {
  //         "Content-Type": "application/json",
  //         Authorization: `Bearer ${token}`,
  //       },
  //       body: JSON.stringify({
  //         latitude: location.latitude,
  //         longitude: location.longitude,
  //       }),
  //     });

  //     if (!response.ok) {
  //       if (response.status === 401) {
  //         throw new Error("Unauthorized: Please log in again");
  //       }
  //       throw new Error("Failed to mark attendance");
  //     }

  //     const data = await response.json();
  //     if (data.success && data.code === 200) {
  //       setIsCheckedIn(true);
  //       setModalMessage("Attendance marked");
  //       setShowModal(true);
  //       setTimeout(() => setShowModal(false), 3000);
  //       await fetchAttendanceStatus();
  //       await refetch();
  //     } else {
  //       throw new Error(data.message || "Failed to mark attendance");
  //     }
  //   } catch (error) {
  //     console.error("Check-in error:", error);
  //     const errorMessage =
  //       error instanceof Error ? error.message : "Error marking attendance";
  //     setModalMessage(errorMessage);
  //     setShowModal(true);
  //     setTimeout(() => setShowModal(false), 3000);
  //   } finally {
  //     setIsLoading(false);
  //   }
  // };

  const { mutate: checkIn, isPending } = useCheckIn({
    onSuccess: async (res) => {
      if (res.success && res.code === 200) {
        // Remove this line - the hook will automatically update isCheckedIn
        // IsCheckedIn(true);

        setModalMessage("Attendance marked successfully");
        setShowModal(true);
        setTimeout(() => setShowModal(false), 3000);

        // Just refetch the status to get updated checked_in state
        await refetchAttendanceStatus();
        await refetch();
      } else {
        throw new Error(res.message);
      }
    },
    onError: (err) => {
      setModalMessage(err.message || "Failed to check in");
      setShowModal(true);
      setTimeout(() => setShowModal(false), 3000);
    },
  });
  const handleCheckIn = async () => {
    if (sessionStatus === "loading" || !session) {
      setModalMessage("Please wait or log in.");
      setShowModal(true);
      setTimeout(() => setShowModal(false), 3000);
      return;
    }

    const location = await getCurrentLocation();

    checkIn({
      latitude: location.latitude,
      longitude: location.longitude,
    });
  };

  // const handleCheckOut = async () => {
  //   if (sessionStatus === "loading" || !session) {
  //     setModalMessage("Please wait or log in.");
  //     setShowModal(true);
  //     setTimeout(() => setShowModal(false), 3000);
  //     return;
  //   }

  //   const token = session.accessToken;
  //   setIsLoading(true);

  //   try {
  //     const location = await getCurrentLocation();

  //     const response = await fetch(`${BASE_URL}/attendance/checkout`, {
  //       method: "POST",
  //       headers: {
  //         "Content-Type": "application/json",
  //         Authorization: `Bearer ${token}`,
  //       },
  //       body: JSON.stringify({
  //         latitude: location.latitude,
  //         longitude: location.longitude,
  //       }),
  //     });

  //     if (!response.ok) {
  //       if (response.status === 401) {
  //         throw new Error("Unauthorized: Please log in again");
  //       }
  //       throw new Error("Failed to mark check-out");
  //     }

  //     const data = await response.json();
  //     if (data.success && data.code === 200) {
  //       setIsCheckedIn(false);
  //       setModalMessage("Check-out marked successfully");
  //       setShowModal(true);
  //       setTimeout(() => setShowModal(false), 3000);
  //       await fetchAttendanceStatus();
  //       await refetch();
  //     } else {
  //       throw new Error(data.message || "Failed to mark check-out");
  //     }
  //   } catch (error) {
  //     console.error("Check-out error:", error);
  //     const errorMessage =
  //       error instanceof Error ? error.message : "Error marking check-out";
  //     setModalMessage(errorMessage);
  //     setShowModal(true);
  //     setTimeout(() => setShowModal(false), 3000);
  //   } finally {
  //     setIsLoading(false);
  //   }
  // };

  const { mutateAsync: checkOut } = useCheckOut({
    onSuccess: async (data) => {
      if (data.success && data.code === 200) {
        // Remove this line - the hook will automatically update isCheckedIn
        // setIsCheckedIn(false);

        setModalMessage("Check-out marked successfully");
        setShowModal(true);
        setTimeout(() => setShowModal(false), 3000);

        // Just refetch the status
        await refetchAttendanceStatus();
        await refetch();
      }
    },
    onError: (error) => {
      setModalMessage(error.message || "Error marking check-out");
      setShowModal(true);
      setTimeout(() => setShowModal(false), 3000);
    },
  });

  const handleCheckOut = async () => {
    if (sessionStatus === "loading" || !session) {
      setModalMessage("Please wait or log in.");
      setShowModal(true);
      setTimeout(() => setShowModal(false), 3000);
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
    if (hasCompletedDay) return;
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

      // Parse date safely
      const recordDate = new Date(record.date);
      if (isNaN(recordDate.getTime())) {
        return false; // Skip invalid dates
      }

      const recordDateString = recordDate.toISOString().split("T")[0];

      // Check if it's today's record AND has clock_out time
      const hasClockOut =
        record.clock_out &&
        record.clock_out.trim() !== "" &&
        record.clock_out !== null;

      return recordDateString === todayString && hasClockOut;
    });

    setHasCompletedDay(!!todayRecord);
  };
  // Check attendance completion when records change
  useEffect(() => {
    checkTodayAttendanceCompletion();
  }, [attendanceRecords]);

  const handleRowClick = (employeeId: number) => {
    router.push(`/admin/attendance/${employeeId}`);
  };

  const handleStatusChange = (attendanceId: number, statusCode: number) => {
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

  const handleSort = useCallback(
    (field: SortField) => {
      const newDirection: SortDirection =
        sortField === field && sortDirection === "asc" ? "desc" : "asc";
      setSortField(field);
      setSortDirection(newDirection);
    },
    [sortField, sortDirection]
  );

  if (sessionStatus === "loading") {
    return (
      <div className="relative w-full h-full bg-white">
        {/* Loader overlay for progress, not blocking main content */}
        {isLoading && (
          <div className="fixed inset-0 bg-white bg-opacity-60 flex items-center justify-center z-50">
            <Loader isLoading={true} />
          </div>
        )}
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
  // Memoize the sorted records
  const sortedRecords = useMemo(() => {
    if (!attendanceRecords) return [];

    const recordsToSort = [...attendanceRecords];

    if (!sortField) return recordsToSort;

    return recordsToSort.sort((a, b) => {
      let aValue: string | number = (a as any)[sortField];
      let bValue: string | number = (b as any)[sortField];

      // For string fields, compare case-insensitively
      if (typeof aValue === "string" && typeof bValue === "string") {
        aValue = aValue.toLowerCase();
        bValue = bValue.toLowerCase();
      }

      if (aValue < bValue) return sortDirection === "asc" ? -1 : 1;
      if (aValue > bValue) return sortDirection === "asc" ? 1 : -1;
      return 0;
    });
  }, [attendanceRecords, sortField, sortDirection]);

  const totalPages = Math.ceil(sortedRecords.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = Math.min(startIndex + itemsPerPage, sortedRecords.length);
  const currentRecords = sortedRecords.slice(startIndex, endIndex);
  const SortableHeader = useCallback(
    ({ field, children }: { field: SortField; children: React.ReactNode }) => (
      <th
        className="px-2 text-left text-sm font-medium text-gray-500 dark:text-[#e3e3e3] "
        onClick={() => handleSort(field)}
      >
        <div className="flex items-center space-x-1">
          <span>{children}</span>
          <div className="text-gray-400 text-sm mt-[-2px] hover:text-black">
            <span className="font-medium text-[10px] ml-[1px] ">&#8597;</span>{" "}
          </div>
        </div>
      </th>
    ),
    [handleSort]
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
        render: (record: AttendanceRecord) => highlightMatch(record.clock_in),
      },
      {
        key: "clock_out" as SortField,
        label: "Clock Out",
        render: (record: AttendanceRecord) => highlightMatch(record.clock_out),
      },
      {
        key: "working_hours" as SortField,
        label: "Working Hours",
        render: (record: AttendanceRecord) =>
          highlightMatch(record.working_hours),
      },
      {
        key: "apply_waiver" as SortField,
        label: "Apply Waiver",
        render: (record: AttendanceRecord) => (
          <span>{highlightMatch(record.apply_waiver)}</span>
        ),
      },
      {
        key: "status" as SortField,
        label: "Status",
        render: (record: AttendanceRecord) => highlightMatch(record.status),
      },
    ],
    [searchQuery]
  );

  useEffect(() => {
    if (showColumnModal) {
      setTempColumns([...selectedColumns]);
    }
  }, [showColumnModal, selectedColumns]);

  return (
    <div className="container mx-auto bg-white dark:bg-gray-900 ">
      <link
        rel="preload"
        href="/animations/loading-spinner.json"
        as="fetch"
        crossOrigin="anonymous"
      />

      <Loader isLoading={isLoading} />

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
          <div className="bg-white  shadow-lg p-8 w-full max-w-sm text-center relative">
            {/* Close Button */}
            <button
              onClick={() => setShowModal(false)}
              className="absolute top-3 right-3 text-gray-400 hover:text-gray-600"
            >
              ✕
            </button>

            {/* Check Icon */}
            <div className="flex items-center border-[5px] border-green-500 justify-center w-16 h-16 mx-auto rounded-full mb-4">
              <svg
                className="w-8 h-8 text-green-500"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="3"
                  d="M5 13l4 4L19 7"
                />
              </svg>
            </div>

            {/* Title */}
            <h2 className="text-2xl font-bold text-gray-800 mb-2">Success!</h2>

            {/* Description */}
            <p className="text-sm text-gray-500 mb-6">
              Your attendance marked successfully
            </p>

            {/* Button */}
            <button
              onClick={() => setShowModal(false)}
              className="bg-[#1763D0] text-white px-6 py-2  font-medium hover:bg-blue-700 transition"
            >
              Awesome!
            </button>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="flex justify-between items-center mb-1 mt-[-6px]">
        <div className="flex items-center space-x-2">
          <div className="relative status-dropdown">
            <button
              onClick={toggleAttendanceDropdown}
              className="flex items-center space-x-2 text-xl font-medium text-black dark:text-gray-100 hover:text-gray-700 dark:hover:text-gray-300"
            >
              <span>{selectedAttendance}</span>
              <svg
                className={`w-4 h-4 text-gray-600 transform transition-transform ${
                  isAttendanceDropdownOpen ? "rotate-180" : ""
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
                    Attendance Status
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center space-x-1">
          <button
            onClick={handleAttendanceClick}
            disabled={isLoading || hasCompletedDay}
            className={`px-2 py-0.5 gap-1 ${
              hasCompletedDay
                ? "bg-gray-400 cursor-not-allowed"
                : isCheckedIn
                  ? "bg-red-500 hover:bg-red-600 border border-red-500"
                  : "bg-[#F7AC25] hover:bg-[#E8993F] border border-[#F7AC25]"
            }font-medium rounded-[3px] flex items-center text-xs text-white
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
          {/* <div className="relative main-menu">
            <button className="px-1.5 py-1 flex bg-[#FAFAFA] items-center justify-center text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-[#e3e3e3] border border-gray-300 dark:border-gray-600 rounded-[3px] hover:bg-gray-100 dark:hover:bg-gray-700">
              <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                <path d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z" />
              </svg>
            </button>
          </div> */}
        </div>
      </div>

      {/* Profile Section */}
      <div className="border border-[#e3e3e3]  mb-1 ">
        <div className="flex justify-between px-2">
          {/* Left Profile Section */}
          <div className="flex flex-col py-2">
            <div className="flex items-start gap-3">
              <div className="w-13 h-13 bg-[rgba(100,121,171,0.19)] rounded-full flex items-center justify-center text-xl font-semibold text-[rgba(7, 28, 80, 0.44)] ">
                {user.avatar_initials}
              </div>
              <div>
                <h4 className="text-md font-semibold text-[#071C50] mb-2 mt-1">
                  {user.name}
                </h4>
                <p className="text-[rgba(7, 28, 80, 0.5)] text-xs mt-1 ">
                  {user.phone}
                </p>
              </div>
            </div>
            <div className="flex gap-4 mt-2">
              <a
                href="#"
                className="text-[#7d9be7] font-semibold text-sm underline"
              >
                Edit
              </a>
              <a href="#" className="text-[#7d9be7] font-semibold text-sm">
                {user.circle}
              </a>
            </div>
          </div>

          {/* Divider */}
          {/* <div className="w-px bg-[#e5edf9]"></div> */}

          {/* Right Profile Section */}
          <div className="flex flex-col text-[#071c50] py-0.5 pl-8 border-l border-[#e5edf9]">
            <h4 className="text-md font-medium mb-0.5">Current Status</h4>
            <div className="space-y-1">
              <div className="grid grid-cols-[120px_1fr] items-center">
                <span className="text-sm font-normal opacity-50">
                  Designation
                </span>
                <span className="text-xs font-medium">{user.designation}</span>
              </div>
              <div className="grid grid-cols-[120px_1fr] items-center">
                <span className="text-sm font-normal opacity-50">
                  Reported to
                </span>
                <div className="flex items-center gap-0.5">
                  <div className="w-5 h-5 bg-gray-300 rounded-full overflow-hidden">
                    <img
                      src={user.reported_to.avatar}
                      alt="Profile"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <span className="text-xs font-medium">
                    {user.reported_to.name}
                  </span>
                </div>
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

      {/* Table Container */}
      <div className="border border-[#e3e3e3] ">
        {isAttendanceloading ? (
          <div className="flex justify-center items-center h-40">
            <Loader isLoading={true} />
          </div>
        ) : (
          <table className="w-full [&>thead>tr>th]:py-2 [&>tbody>tr>td]:py-2 ">
            <thead className="bg-[#F4F8FB]">
              <tr>
                {/* First column: Customize button */}
                <th className="px-2 text-left text-xs font-medium text-gray-500 w-[40px]">
                  <button onClick={() => setShowColumnModal(true)}>
                    <img
                      src="/images/icon/customize-icon.svg"
                      alt="customize-icon"
                      className="w-3 h-3 mx-auto"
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

                <th className="px-2 w-20 text-left text-xs font-medium text-gray-500 dark:text-gray-300 relative">
                  <div className="flex items-center gap-1">
                    <svg
                      onClick={() => setIsSearchOpen(!isSearchOpen)}
                      className="w-3 h-3 text-gray-600 cursor-pointer hover:text-gray-800"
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
                          className="ml-1 px-2 py-0.5 text-xs border border-[#e3e3e3] rounded focus:outline-none"
                        />
                      </>
                    )}
                  </div>
                </th>
              </tr>
            </thead>

            <tbody>
              {currentRecords.map((record) => (
                <tr
                  key={record.id}
                  className={
                    "border-b border-gray-200 hover:bg-gray-50 h-11 cursor-pointer"
                  }
                  onClick={() => handleRowClick(record.employee_id)}
                >
                  <td className="pl-2"></td>
                  {selectedColumns.map((colKey) => {
                    const col = allColumns.find((c) => c.key === colKey);
                    return (
                      <td key={colKey} className="px-2 text-sm text-gray-600">
                        {col?.render
                          ? col.render(record)
                          : (record as any)[colKey]}
                      </td>
                    );
                  })}

                  <td className="px-2"></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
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

        {!isLoading && (
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between px-4 py-2 bg-white  dark:text-white text-xs gap-4">
            <div className="flex flex-col sm:flex-row sm:items-center gap-4">
              <div className="text-[#5C5C5C] font-thin text-xs">
                Showing {startIndex + 1}-{endIndex} of{" "}
                {attendanceRecords.length} entries
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-[#5C5C5C] dark:text-[#5C5C5C] font-light pl-3">
                  Entries per page:
                </span>

                <div className="relative">
                  <button
                    onClick={() =>
                      setIsEntriesDropdownOpen(!isEntriesDropdownOpen)
                    }
                    className="flex text-xs items-center gap-1 px-2 py-0.5 border border-[#e3e3e3] rounded text-[#5C5C5C] font-light  hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors duration-200"
                  >
                    <span>{itemsPerPage}</span>
                    <svg
                      className={`w-3.5 h-3.5 text-[#5C5C5C] font-thin transform transition-transform ${
                        isEntriesDropdownOpen ? "rotate-180" : ""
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

                  {isEntriesDropdownOpen && (
                    <div className="absolute right-0 mt-1.5 w-12 bg-white dark:bg-gray-800 rounded-sm shadow-lg border border-[#e3e3e3] dark:border-[#e5e5e5] z-50">
                      <div className="py-1">
                        {[10, 20, 50, 100, 200].map((value) => (
                          <button
                            key={value}
                            onClick={() => {
                              setItemsPerPage(value);
                              setIsEntriesDropdownOpen(false);
                            }}
                            className={`w-full text-left px-4 py-1 text-xs hover:bg-gray-100 dark:hover:bg-gray-700 ${
                              itemsPerPage === value
                                ? "bg-blue-50 dark:bg-blue-900 text-blue-700 dark:text-blue-300"
                                : "text-gray-700 dark:text-gray-300"
                            }`}
                          >
                            {value}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                disabled={currentPage === 1}
                className="px-3 py-1 border border-[#e3e3e3] rounded hover:bg-gray-100 dark:hover:bg-gray-700 dark:border-[#e5e5e5] disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
              >
                Previous
              </button>
              <p className="px-2 text-xs text-[#5C5C5C] dark:text-[#5C5C5C] font-light">
                {currentPage} of {totalPages} Pages
              </p>
              <button
                onClick={() =>
                  setCurrentPage(Math.min(totalPages, currentPage + 1))
                }
                disabled={currentPage === totalPages}
                className="px-3 py-1 border border-[#e3e3e3] rounded hover:bg-gray-100 dark:hover:bg-gray-700 dark:border-[#e5e5e5] disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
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

export default AttendanceStatus;
