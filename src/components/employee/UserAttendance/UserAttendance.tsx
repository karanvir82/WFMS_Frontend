'use client';
import React, { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';

const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://69.62.85.16:8000';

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

    const formatDateForURL = (isoString: string) => {
        return new Date(isoString).toISOString().split('T')[0]; // Returns YYYY-MM-DD
    };
    const handleRowClick = (created_at: string) => {
        const formattedDate = formatDateForURL(created_at);

        // Use employee ID from the employee data (if available) or remove /user/[employeeId] if not needed
        const employeeId = employee?.employee_id || 'test';
        router.push(`/employee/attendance/user/${employeeId}/${formattedDate}`);
    };

    // Format time from ISO string to readable format
    const formatTime = (isoString: string) => {
        return new Date(isoString).toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit',
            hour12: true
        });
    };

    // Format date from ISO string
    const formatDate = (isoString: string) => {
        return new Date(isoString).toLocaleDateString('en-GB', {
            day: '2-digit',
            month: '2-digit',
            year: '2-digit'
        });
    };

    // Fetch attendance status (check-in status)
    const fetchAttendanceStatus = async () => {
        try {
            const response = await fetch(`${BASE_URL}/attendance/checkin/status`, {
                headers: {
                    'Authorization': `Bearer ${session?.accessToken}`,
                    'Content-Type': 'application/json',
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
            console.error('Error fetching attendance status:', err);
        }
    };

    // Check if user has completed both check-in and check-out for today
    const checkTodayAttendanceCompletion = () => {
        if (!employee || !attendanceData || !Array.isArray(attendanceData) || attendanceData.length === 0) return;

        const today = new Date().toLocaleDateString('en-GB', {
            day: '2-digit',
            month: '2-digit',
            year: '2-digit',
        });

        const todayRecord = attendanceData.find(record => {
            const recordDate = new Date(record.created_at).toLocaleDateString('en-GB', {
                day: '2-digit',
                month: '2-digit',
                year: '2-digit',
            });
            return recordDate === today && record.employee_id === employee.employee_id;
        });

        if (todayRecord && todayRecord.checkout.time) {
            setHasCompletedDay(true);
        } else {
            setHasCompletedDay(false);
        }
    };

    // Get current location
    const getCurrentLocation = (): Promise<{ latitude: number; longitude: number }> => {
        return new Promise((resolve, reject) => {
            if (!navigator.geolocation) {
                reject(new Error('Geolocation is not supported by this browser.'));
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
                    console.warn('Location access denied, using default coordinates:', error);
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
        if (status === 'loading' || !session) {
            setModalMessage('Please wait or log in.');
            setShowModal(true);
            setTimeout(() => setShowModal(false), 3000);
            return;
        }

        setIsAttendanceLoading(true);

        try {
            const location = await getCurrentLocation();

            const response = await fetch(`${BASE_URL}/attendance/checkin`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${session.accessToken}`,
                },
                body: JSON.stringify({
                    latitude: location.latitude,
                    longitude: location.longitude,
                }),
            });

            if (!response.ok) {
                if (response.status === 401) {
                    throw new Error('Unauthorized: Please log in again');
                }
                throw new Error('Failed to mark attendance');
            }

            const data = await response.json();
            if (data.success && data.code === 200) {
                setIsCheckedIn(true);
                setModalMessage('Check-in successful!');
                setShowModal(true);
                setTimeout(() => setShowModal(false), 3000);
                // Refresh data after successful check-in
                await Promise.all([fetchAttendanceStatus(), fetchAttendanceData()]);
            } else {
                throw new Error(data.message || 'Failed to mark attendance');
            }
        } catch (error) {
            console.error('Check-in error:', error);
            const errorMessage = error instanceof Error ? error.message : 'Error marking attendance';
            setModalMessage(errorMessage);
            setShowModal(true);
            setTimeout(() => setShowModal(false), 3000);
        } finally {
            setIsAttendanceLoading(false);
        }
    };

    // Handle check-out
    const handleCheckOut = async () => {
        if (status === 'loading' || !session) {
            setModalMessage('Please wait or log in.');
            setShowModal(true);
            setTimeout(() => setShowModal(false), 3000);
            return;
        }

        setIsAttendanceLoading(true);

        try {
            const location = await getCurrentLocation();

            const response = await fetch(`${BASE_URL}/attendance/checkout`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${session.accessToken}`,
                },
                body: JSON.stringify({
                    latitude: location.latitude,
                    longitude: location.longitude,
                }),
            });

            if (!response.ok) {
                if (response.status === 401) {
                    throw new Error('Unauthorized: Please log in again');
                }
                throw new Error('Failed to mark check-out');
            }

            const data = await response.json();
            if (data.success && data.code === 200) {
                setIsCheckedIn(false);
                setModalMessage('Check-out successful!');
                setShowModal(true);
                setTimeout(() => setShowModal(false), 3000);
                // Refresh data after successful check-out
                await Promise.all([fetchAttendanceStatus(), fetchAttendanceData()]);
            } else {
                throw new Error(data.message || 'Failed to mark check-out');
            }
        } catch (error) {
            console.error('Check-out error:', error);
            const errorMessage = error instanceof Error ? error.message : 'Error marking check-out';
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
        try {
            const response = await fetch(`${BASE_URL}/employee/me`, {
                headers: {
                    'Authorization': `Bearer ${session?.accessToken}`,
                    'Content-Type': 'application/json',
                },
            });

            if (!response.ok) {
                throw new Error('Failed to fetch employee data');
            }

            const result: ApiResponse<Employee> = await response.json();
            if (result.success) {
                setEmployee(result.data);
            } else {
                throw new Error(result.message);
            }
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to fetch employee data');
            console.error('Error fetching employee data:', err);
        }
    };

    // Fetch attendance data
    const fetchAttendanceData = async () => {
        try {
            const response = await fetch(
                `${BASE_URL}/attendance/details?year=${selectedYear}&month=${selectedMonth}&page=${currentPage}&page_size=${itemsPerPage}`,
                {
                    headers: {
                        'Authorization': `Bearer ${session?.accessToken}`,
                        'Content-Type': 'application/json',
                    },
                }
            );

            if (!response.ok) {
                throw new Error('Failed to fetch attendance data');
            }

            const result: ApiResponse<AttendanceResponse> = await response.json();
            if (result.success) {
                setAttendanceData(result.data.records);
                setTotalRecords(result.data.total_records);
            } else {
                throw new Error(result.message);
            }
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to fetch attendance data');
            console.error('Error fetching attendance data:', err);
        }
    };

    // Convert work_hours to readable format
    const formatWorkHours = (workHours: string) => {
        // Parse the time string like "0:00:19.359443"
        const parts = workHours.split(':');
        if (parts.length >= 2) {
            const hours = parseInt(parts[0]);
            const minutes = parseInt(parts[1]);
            if (hours === 0 && minutes === 0) {
                return '00:00 Hours';
            }
            return `${hours}:${minutes.toString().padStart(2, '0')} Hours`;
        }
        return workHours;
    };

    // Initial data loading
    useEffect(() => {
        if (status === 'authenticated' && session?.accessToken) {
            setLoading(true);
            setError(null);
            Promise.all([fetchEmployeeData(), fetchAttendanceData(), fetchAttendanceStatus()])
                .then(() => setDataLoaded(true))
                .catch((err) => {
                    console.error('Error loading data:', err);
                    setError('Failed to load data');
                })
                .finally(() => setLoading(false));
        } else if (status === 'unauthenticated') {
            setLoading(false);
        }
    }, [status, session]);

    // Check attendance completion when records or employee data changes
    useEffect(() => {
        checkTodayAttendanceCompletion();
    }, [attendanceData, employee]);

    // Refetch attendance when pagination or filters change
    useEffect(() => {
        if (status === 'authenticated' && session?.accessToken && dataLoaded) {
            fetchAttendanceData();
        }
    }, [currentPage, itemsPerPage, selectedYear, selectedMonth, dataLoaded]);

    if (status === 'loading' || loading) {
        return (
            <div className="container mx-auto bg-white dark:bg-gray-900 min-h-screen flex items-center justify-center">
                <div className="text-lg">Loading...</div>
            </div>
        );
    }

    if (status === 'unauthenticated') {
        return (
            <div className="container mx-auto bg-white dark:bg-gray-900 min-h-screen flex items-center justify-center">
                <div className="text-lg">Please sign in to view attendance records.</div>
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
            <div className="flex justify-between items-center mb-2 px-4 pt-4">
                <div className="flex items-center space-x-2">
                    <div className="relative">
                        <button className="flex items-center space-x-2 text-xl font-semibold text-gray-900 dark:text-gray-100 hover:text-gray-700 dark:hover:text-gray-300">
                            <span>Attendance Record</span>
                            <svg className="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                            </svg>
                        </button>
                    </div>
                </div>
                <div className="flex space-x-2">
                    <button
                        onClick={handleAttendanceClick}
                        disabled={isAttendanceLoading || hasCompletedDay}
                        className={`px-6 py-2 ${hasCompletedDay
                            ? 'bg-gray-400 cursor-not-allowed'
                            : isCheckedIn
                                ? 'bg-red-500 hover:bg-red-600'
                                : 'bg-orange-500 hover:bg-orange-600'
                            } text-white font-medium text-sm rounded-lg flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200`}
                    >
                        {isAttendanceLoading ? (
                            <>
                                <svg
                                    className="animate-spin h-4 w-4 text-white"
                                    xmlns="http://www.w3.org/2000/svg"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                >
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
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
                                        ? 'Day Completed'
                                        : isCheckedIn
                                            ? 'End your day'
                                            : 'Start your day'}
                                </span>
                                <div className={`w-4 h-4 bg-white rounded-full flex items-center justify-center`}>
                                    <span className={`${hasCompletedDay
                                        ? 'text-gray-400'
                                        : isCheckedIn
                                            ? 'text-red-500'
                                            : 'text-orange-500'
                                        } text-xs font-bold`}>
                                        {hasCompletedDay ? '✓' : isCheckedIn ? '−' : '+'}
                                    </span>
                                </div>
                            </>
                        )}
                    </button>
                    <button className="p-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 border border-gray-300 dark:border-gray-600 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700">
                        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                            <path d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z" />
                        </svg>
                    </button>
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
                        <h3 className="text-lg font-medium text-gray-900 mb-4">{modalMessage}</h3>
                        <div className="w-full bg-gray-200 rounded-full h-1">
                            <div
                                className="bg-green-500 h-1 rounded-full animate-pulse"
                                style={{ width: '100%' }}
                            ></div>
                        </div>
                    </div>
                </div>
            )}

            {/* Profile Section */}
            {employee && (
                <div className="border border-gray-200 p-5 mb-1 mx-4">
                    <div className="flex justify-between">
                        {/* Left Profile Section */}
                        <div className="flex flex-col">
                            <div className="flex items-start gap-3">
                                <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center text-xl font-semibold text-blue-800">
                                    {employee.name.split(' ').map(n => n[0]).join('').toUpperCase()}
                                </div>
                                <div>
                                    <h4 className="text-xl font-semibold text-[#071c50] mb-1">{employee.name}</h4>
                                    <p className="text-gray-500 text-base opacity-50">{employee.email}</p>
                                </div>
                            </div>
                            <div className="flex gap-4 mt-5">
                                <a href="#" className="text-[#7d9be7] font-semibold text-sm underline">Edit</a>
                                <span className="text-[#7d9be7] font-semibold text-sm">{employee.employee_code}</span>
                            </div>
                        </div>

                        {/* Divider */}
                        <div className="w-px bg-[#e5edf9] mx-20"></div>

                        {/* Right Profile Section */}
                        <div className="flex flex-col text-[#071c50]">
                            <h4 className="text-base font-semibold mb-4">Current Status</h4>

                            <div className="space-y-4">
                                <div className="flex items-center gap-8">
                                    <span className="text-sm font-normal w-24">Designation</span>
                                    <span className="text-sm font-semibold bg-gray-100 px-3 py-1 rounded-lg">{employee.role}</span>
                                </div>

                                <div className="flex items-center gap-8">
                                    <span className="text-sm font-normal w-24">Employee ID</span>
                                    <span className="text-sm font-semibold bg-gray-100 px-3 py-1 rounded-lg">{employee.employee_id}</span>
                                </div>

                                <div className="flex items-center gap-8">
                                    <span className="text-sm font-normal w-24">Date</span>
                                    <span className="text-sm font-light bg-gray-100 px-3 py-1 rounded-lg">
                                        📅 {new Date().toLocaleDateString('en-US', {
                                            year: 'numeric',
                                            month: 'long',
                                            day: 'numeric'
                                        })}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Filters */}
            <div className="mx-4 mb-4 flex gap-4">
                <select
                    value={selectedYear}
                    onChange={(e) => setSelectedYear(Number(e.target.value))}
                    className="border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                    {Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - i).map(year => (
                        <option key={year} value={year}>{year}</option>
                    ))}
                </select>
                <select
                    value={selectedMonth}
                    onChange={(e) => setSelectedMonth(Number(e.target.value))}
                    className="border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                    {Array.from({ length: 12 }, (_, i) => i + 1).map(month => (
                        <option key={month} value={month}>
                            {new Date(0, month - 1).toLocaleString('en-US', { month: 'long' })}
                        </option>
                    ))}
                </select>
            </div>

            {/* Attendance Table Section */}
            <div className="mx-4 border border-gray-200 rounded-lg bg-white">
                {/* Table */}
                <div className="overflow-x-auto px-4">
                    <table className="w-full">
                        <thead>
                            <tr className="bg-gray-100 border-b border-gray-200">
                                <th className="text-left py-4 px-6 text-sm font-medium text-gray-900 flex items-center space-x-2">
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                    </svg>
                                    <span>Date</span>
                                </th>
                                <th className="text-left py-4 px-6 text-sm font-medium text-gray-900">Clock In</th>
                                <th className="text-left py-4 px-6 text-sm font-medium text-gray-900">Clock Out</th>
                                <th className="text-left py-4 px-6 text-sm font-medium text-gray-900">Working Hours</th>
                                <th className="text-left py-4 px-6 text-sm font-medium text-gray-900">Location</th>
                                <th className="text-left py-4 px-6 text-sm font-medium text-gray-900">Status</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white">
                            {attendanceData && attendanceData.length > 0 ? (
                                attendanceData.map((record) => (
                                    <tr key={record.id} onClick={() => handleRowClick(record.created_at)} className="border-b border-gray-100 hover:bg-gray-50 cursor-pointer">
                                        <td className="py-4 px-6 text-sm text-gray-900">
                                            {formatDate(record.created_at)}
                                        </td>
                                        <td className="py-4 px-6 text-sm text-gray-900">
                                            {formatTime(record.checkin.time)}
                                        </td>
                                        <td className="py-4 px-6 text-sm text-gray-900">
                                            {record.checkout.time ? formatTime(record.checkout.time) : 'Not marked'}
                                        </td>
                                        <td className="py-4 px-6 text-sm text-gray-900">
                                            {formatWorkHours(record.work_hours)}
                                        </td>
                                        <td className="py-4 px-6 text-sm text-gray-600">
                                            <span className="text-xs bg-gray-100 px-2 py-1 rounded">
                                                {record.checkin.latitude.toFixed(4)}, {record.checkin.logitude.toFixed(4)}
                                            </span>
                                        </td>
                                        <td className="py-4 px-6">
                                            <span className={`inline-flex px-3 py-1 text-xs font-medium rounded-full ${record.checkout.time
                                                ? 'bg-green-100 text-green-800'
                                                : 'bg-yellow-100 text-yellow-800'
                                                }`}>
                                                {record.checkout.time ? 'Complete' : 'Incomplete'}
                                            </span>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={6} className="py-8 px-6 text-center text-gray-500">
                                        No attendance records found for the selected period.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                <div className="flex items-center justify-between px-6 py-4 border-t border-gray-200">
                    <div className="text-sm text-gray-600">
                        Showing results {attendanceData && attendanceData.length > 0 ? startEntry : 0}-{endEntry} of {totalRecords} Entries
                    </div>
                    <div className="flex items-center space-x-4">
                        <div className="flex items-center space-x-2">
                            <select
                                value={itemsPerPage}
                                onChange={(e) => {
                                    setItemsPerPage(Number(e.target.value));
                                    setCurrentPage(1);
                                }}
                                className="border border-gray-300 rounded px-3 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                            >
                                <option value={10}>10</option>
                                <option value={20}>20</option>
                                <option value={50}>50</option>
                            </select>
                        </div>
                        <div className="flex items-center space-x-2">
                            <button
                                onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                                className="px-3 py-1 text-sm text-gray-600 border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50"
                                disabled={currentPage === 1}
                            >
                                Previous
                            </button>
                            <span className="px-3 py-1 text-sm text-gray-600">
                                Page {currentPage}
                            </span>
                            <button
                                onClick={() => setCurrentPage(currentPage + 1)}
                                className="px-3 py-1 text-sm text-gray-600 border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50"
                                disabled={!attendanceData || endEntry >= totalRecords}
                            >
                                Next
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AttendanceRecordPage;