"use client";
import React, { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter, useParams } from "next/navigation";

interface AttendanceRecord {
    id: number;
    date: string;
    clockIn: string;
    clockOut: string;
    workingHours: string;
    applyWavier: string;
    status: 'Approved' | 'Reject';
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

interface Employee {
    core: {
        employee_id: number;
        employee_code: string;
        email: string;
        first_name: string;
        middle_name: string;
        last_name: string;
        short_name: string;
        phone: string;
        dob: string;
        gender: string;
        is_active: number;
        created_at: string;
        role: string | null;
    };
    emp_details: {
        fathers_name: string;
        mothers_name: string;
        marital_status: string;
        spouse_name: string | null;
        alternate_phone: string;
        pan_no: string;
        adhar_no: string;
    };
    addresses: {
        type: string;
        res_no: string;
        res_name: string;
        road_street: string;
        locality_area: string;
        city: string;
        state: string;
        pincode: number;
    }[];
    job_details: {
        designation: string | null;
        circle: string | null;
        branch: string | null;
        department: string | null;
        division: string | null;
        date_of_joining: string | null;
        date_of_leaving: string | null;
    };
}

interface WorkDetail {
    id: number;
    project: {
        id: number;
        client: string;
        name: string;
    };
    site: {
        id: number;
        name: string;
    };
    type: {
        id: number;
        name: string;
        activity: {
            id: number;
            name: string;
        }[];
    }[];
    status: string;
    assigned_by: {
        id: number;
        name: string;
    };
    assigned_at: string;
    start_work: {
        time: string;
        latitude: number | null;
        longitude: number | null;
    };
    end_work: {
        time: string;
        latitude: number | null;
        longitude: number | null;
    };
    remarks: string;
}

interface AttendanceDetail {
    id: number;
    employee_id: number;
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
}

const AttendanceRecordPage: React.FC = () => {
    const { data: session, status: sessionStatus } = useSession();
    const router = useRouter();
    const params = useParams();
    const employeeId = Number(params?.id);
    console.log("employeeId:", employeeId, "params:", params);

    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage, setItemsPerPage] = useState(10);
    const [attendanceData, setAttendanceData] = useState<AttendanceRecord[]>([]);
    const [employee, setEmployee] = useState<Employee | null>(null);
    const [workDetails, setWorkDetails] = useState<WorkDetail[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    const BASE_URL = "http://69.62.85.16:8000/";

    // Create user object from employee data
    const user: User = employee ? {
        name: `${employee.core.first_name} ${employee.core.middle_name} ${employee.core.last_name}`.trim(),
        phone: employee.core.phone,
        designation: employee.job_details.designation || employee.core.role || "Not assigned",
        reported_to: {
            name: "Raghav Menon",
            avatar: "/api/placeholder/22/21"
        },
        avatar_initials: `${employee.core.first_name[0]}${employee.core.last_name[0]}`.toUpperCase(),
        circle: employee.job_details.circle || "Circle-HP"
    } : {
        name: `Employee ${employeeId}`,
        phone: "+91 67686-52551",
        designation: "Technical",
        reported_to: {
            name: "Raghav Menon",
            avatar: "/api/placeholder/22/21"
        },
        avatar_initials: "UK",
        circle: "Circle-HP"
    };

    // Fetch employee data by ID
    const fetchEmployeeData = async () => {
        if (sessionStatus === "loading" || !session || !employeeId || isNaN(employeeId)) return;

        const token = session.accessToken;
        try {
            const response = await fetch(`${BASE_URL}employee/${employeeId}`, {
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
            });
            const data = await response.json();
            if (data.success && data.code === 200) {
                setEmployee(data.data);
            } else {
                console.error("Failed to fetch employee data:", data.message);
            }
        } catch (error) {
            console.error("Error fetching employee data:", error);
        }
    };

    // Fetch attendance details for specific employee
    const fetchAttendanceDetails = async () => {
        if (sessionStatus === "loading" || !session) return;

        const token = session.accessToken;
        try {
            const response = await fetch(`${BASE_URL}attendance/details?year=2025&month=7`, {
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
            });
            const data = await response.json();
            if (data.success && data.code === 200) {
                // Filter records for the specific employee
                const records = data.data.records
                    .filter((record: AttendanceDetail) => record.employee_id === employeeId)
                    .map((record: AttendanceDetail) => ({
                        id: record.id,
                        date: new Date(record.created_at).toLocaleDateString("en-GB", {
                            day: "2-digit",
                            month: "2-digit",
                            year: "2-digit",
                        }),
                        clockIn: new Date(record.checkin.time).toLocaleTimeString("en-US", {
                            hour: "2-digit",
                            minute: "2-digit",
                            hour12: true,
                        }),
                        clockOut: record.checkout.time
                            ? new Date(record.checkout.time).toLocaleTimeString("en-US", {
                                hour: "2-digit",
                                minute: "2-digit",
                                hour12: true,
                            })
                            : "00:00",
                        workingHours: record.work_hours,
                        applyWavier: record.checkout.time ? "Apply Wavier" : "Forget to mark evening attendance",
                        status: record.checkout.time ? 'Approved' : 'Reject'
                    }));

                setAttendanceData(records);
            }
        } catch (error) {
            console.error("Error fetching attendance details:", error);
            // Fallback to mock data if API fails
            setAttendanceData([
                {
                    id: 1,
                    date: '01-05-25',
                    clockIn: '09:30 AM',
                    clockOut: '06:30 PM',
                    workingHours: '9 Hours',
                    applyWavier: 'Apply Wavier',
                    status: 'Approved'
                },
                {
                    id: 2,
                    date: '02-05-25',
                    clockIn: '09:40 AM',
                    clockOut: '07:00 PM',
                    workingHours: '9 Hours',
                    applyWavier: 'Apply Wavier',
                    status: 'Approved'
                },
                {
                    id: 3,
                    date: '05-05-25',
                    clockIn: '09:44 AM',
                    clockOut: '00:00',
                    workingHours: '00:00 Hours',
                    applyWavier: 'Forget to mark evening attendance',
                    status: 'Reject'
                },
                {
                    id: 4,
                    date: '06-05-25',
                    clockIn: '09:30 AM',
                    clockOut: '06:30 PM',
                    workingHours: '9 Hours',
                    applyWavier: 'Apply Wavier',
                    status: 'Approved'
                },
                {
                    id: 5,
                    date: '01-05-25',
                    clockIn: '09:30 AM',
                    clockOut: '06:30 PM',
                    workingHours: '9 Hours',
                    applyWavier: 'Apply Wavier',
                    status: 'Approved'
                },
                {
                    id: 6,
                    date: '02-05-25',
                    clockIn: '09:40 AM',
                    clockOut: '07:00 PM',
                    workingHours: '9 Hours',
                    applyWavier: 'Apply Wavier',
                    status: 'Approved'
                },
                {
                    id: 7,
                    date: '05-05-25',
                    clockIn: '09:44 AM',
                    clockOut: '00:00',
                    workingHours: '00:00 Hours',
                    applyWavier: 'Forget to mark evening attendance',
                    status: 'Reject'
                },
                {
                    id: 8,
                    date: '06-05-25',
                    clockIn: '09:30 AM',
                    clockOut: '06:30 PM',
                    workingHours: '9 Hours',
                    applyWavier: 'Apply Wavier',
                    status: 'Approved'
                }
            ]);
        }
    };

    // Fetch work details for today's date
    const fetchWorkDetails = async () => {
        if (sessionStatus === "loading" || !session) return;

        const token = session.accessToken;
        const today = new Date().toISOString().split('T')[0];

        try {
            const response = await fetch(`${BASE_URL}work/details?date=${today}`, {
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
            });
            const data = await response.json();
            if (data.success && data.code === 200) {
                // Filter work details for the specific employee if needed
                setWorkDetails(data.data);
            }
        } catch (error) {
            console.error("Error fetching work details:", error);
        }
    };

    useEffect(() => {
        console.log("sessionStatus:", sessionStatus, "session:", session);
        const fetchData = async () => {
            setIsLoading(true);
            await Promise.all([
                fetchEmployeeData(),
                fetchAttendanceDetails(),
                fetchWorkDetails()
            ]);
            setIsLoading(false);
        };

        if (sessionStatus !== "loading" && session && employeeId) {
            fetchData();
        }
    }, [session, sessionStatus, employeeId]);

    const totalEntries = attendanceData.length;
    const startEntry = (currentPage - 1) * itemsPerPage + 1;
    const endEntry = Math.min(currentPage * itemsPerPage, totalEntries);
    const currentRecords = attendanceData.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

    if (sessionStatus === "loading" || isLoading) {
        return <div className="flex items-center justify-center h-screen">Loading...</div>;
    }

    if (sessionStatus === "unauthenticated") {
        return <div className="flex items-center justify-center h-screen">Please log in.</div>;
    }

    return (
        <div className="container mx-auto bg-white dark:bg-gray-900 min-h-screen">
            {/* Header */}
            <div className="flex justify-between items-center mb-2 px-4 pt-4">
                <div className="flex items-center space-x-2">
                    <button
                        onClick={() => router.back()}
                        className="mr-2 p-2 hover:bg-gray-100 rounded-md"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
                        </svg>
                    </button>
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
                    <button className="bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors">
                        <span>Mark Attendance</span>
                        <div className="w-2 h-2 bg-white rounded-full"></div>
                    </button>
                    <button className="p-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 border border-gray-300 dark:border-gray-600 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700">
                        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                            <path d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z" />
                        </svg>
                    </button>
                </div>
            </div>

            {/* Profile Section */}
            <div className="border border-gray-200 p-5 mb-1 mx-4">
                <div className="flex justify-between">
                    {/* Left Profile Section */}
                    <div className="flex flex-col">
                        <div className="flex items-start gap-3">
                            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center text-xl font-semibold text-blue-800">
                                {user.avatar_initials}
                            </div>
                            <div>
                                <h4 className="text-xl font-semibold text-[#071c50] mb-1">{user.name}</h4>
                                <p className="text-gray-500 text-base opacity-50">{user.phone}</p>
                                {employee && (
                                    <>
                                        <p className="text-gray-500 text-sm opacity-50">{employee.core.email}</p>
                                        <p className="text-gray-500 text-xs opacity-50">ID: {employee.core.employee_code}</p>
                                    </>
                                )}
                            </div>
                        </div>
                        <div className="flex gap-4 mt-5">
                            <a href="#" className="text-[#7d9be7] font-semibold text-sm underline">Edit</a>
                            <a href="#" className="text-[#7d9be7] font-semibold text-sm">{user.circle}</a>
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
                                <span className="text-sm font-semibold bg-gray-100 px-3 py-1 rounded-lg">{user.designation}</span>
                            </div>

                            <div className="flex items-center gap-8">
                                <span className="text-sm font-normal w-24">Reported to</span>
                                <div className="flex items-center gap-2 bg-gray-100 px-3 py-1 rounded-lg">
                                    <div className="w-5 h-5 bg-gray-300 rounded-full overflow-hidden">
                                        <img src={user.reported_to.avatar} alt="Profile" className="w-full h-full object-cover" />
                                    </div>
                                    <span className="text-sm font-semibold">{user.reported_to.name}</span>
                                </div>
                            </div>

                            <div className="flex items-center gap-8">
                                <span className="text-sm font-normal w-24">Date</span>
                                <span className="text-sm font-light bg-gray-100 px-3 py-1 rounded-lg">📅 {new Date().toLocaleDateString("en-US", {
                                    year: "numeric",
                                    month: "long",
                                    day: "numeric"
                                })}</span>
                            </div>

                            {employee && (
                                <>
                                    <div className="flex items-center gap-8">
                                        <span className="text-sm font-normal w-24">Employee ID</span>
                                        <span className="text-sm font-light bg-gray-100 px-3 py-1 rounded-lg">{employee.core.employee_code}</span>
                                    </div>

                                    <div className="flex items-center gap-8">
                                        <span className="text-sm font-normal w-24">Department</span>
                                        <span className="text-sm font-light bg-gray-100 px-3 py-1 rounded-lg">{employee.job_details.department || "Not assigned"}</span>
                                    </div>

                                    <div className="flex items-center gap-8">
                                        <span className="text-sm font-normal w-24">Branch</span>
                                        <span className="text-sm font-light bg-gray-100 px-3 py-1 rounded-lg">{employee.job_details.branch || "Not assigned"}</span>
                                    </div>

                                    <div className="flex items-center gap-8">
                                        <span className="text-sm font-normal w-24">DOB</span>
                                        <span className="text-sm font-light bg-gray-100 px-3 py-1 rounded-lg">{new Date(employee.core.dob).toLocaleDateString()}</span>
                                    </div>

                                    <div className="flex items-center gap-8">
                                        <span className="text-sm font-normal w-24">Gender</span>
                                        <span className="text-sm font-light bg-gray-100 px-3 py-1 rounded-lg">{employee.core.gender || "Not specified"}</span>
                                    </div>

                                    <div className="flex items-center gap-8">
                                        <span className="text-sm font-normal w-24">Marital Status</span>
                                        <span className="text-sm font-light bg-gray-100 px-3 py-1 rounded-lg">{employee.emp_details.marital_status}</span>
                                    </div>
                                </>
                            )}

                            <div className="flex items-center gap-8">
                                <span className="text-sm font-normal w-24">Status</span>
                                <div className="flex items-center gap-2 bg-gray-100 px-3 py-1 rounded-lg">
                                    <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                    </svg>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Work Details Section - Show if there are work details */}
            {workDetails.length > 0 && (
                <div className="border border-gray-200 p-5 mb-1 mx-4">
                    <h4 className="text-base font-semibold mb-4 text-[#071c50]">Today's Work Details</h4>
                    <div className="grid gap-4">
                        {workDetails.map((work) => (
                            <div key={work.id} className="bg-gray-50 p-4 rounded-lg">
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                    <div>
                                        <span className="text-sm font-medium text-gray-600">Project:</span>
                                        <p className="text-sm text-gray-800">{work.project.name}</p>
                                        <p className="text-xs text-gray-600">Client: {work.project.client}</p>
                                    </div>
                                    <div>
                                        <span className="text-sm font-medium text-gray-600">Site:</span>
                                        <p className="text-sm text-gray-800">{work.site.name}</p>
                                    </div>
                                    <div>
                                        <span className="text-sm font-medium text-gray-600">Status:</span>
                                        <p className="text-sm text-gray-800">
                                            {work.status === "5" ? "Completed" : work.status === "1" ? "Assigned" : "In Progress"}
                                        </p>
                                    </div>
                                </div>
                                {work.remarks && (
                                    <div className="mt-2">
                                        <span className="text-sm font-medium text-gray-600">Remarks:</span>
                                        <p className="text-sm text-gray-800">{work.remarks}</p>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            )}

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
                                    <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                                    </svg>
                                </th>
                                <th className="text-left py-4 px-6 text-sm font-medium text-gray-900">
                                    <div className="flex items-center space-x-2">
                                        <span>Clock In</span>
                                        <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                                        </svg>
                                    </div>
                                </th>
                                <th className="text-left py-4 px-6 text-sm font-medium text-gray-900">
                                    <div className="flex items-center space-x-2">
                                        <span>Clock Out</span>
                                        <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                                        </svg>
                                    </div>
                                </th>
                                <th className="text-left py-4 px-6 text-sm font-medium text-gray-900">
                                    <div className="flex items-center space-x-2">
                                        <span>Working Hours</span>
                                        <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                                        </svg>
                                    </div>
                                </th>
                                <th className="text-left py-4 px-6 text-sm font-medium text-gray-900">
                                    <div className="flex items-center space-x-2">
                                        <span>Apply Wavier</span>
                                        <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                                        </svg>
                                    </div>
                                </th>
                                <th className="text-left py-4 px-6 text-sm font-medium text-gray-900">Status</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white">
                            {currentRecords.map((record, index) => (
                                <tr key={record.id} className="border-b border-gray-100 hover:bg-gray-50">
                                    <td className="py-4 px-6 text-sm text-gray-900">{record.date}</td>
                                    <td className="py-4 px-6 text-sm text-gray-900">{record.clockIn}</td>
                                    <td className="py-4 px-6 text-sm text-gray-900">{record.clockOut}</td>
                                    <td className="py-4 px-6 text-sm text-gray-900">{record.workingHours}</td>
                                    <td className="py-4 px-6 text-sm text-gray-600">{record.applyWavier}</td>
                                    <td className="py-4 px-6">
                                        <span className={`inline-flex px-3 py-1 text-xs font-medium rounded-full ${record.status === 'Approved'
                                            ? 'bg-green-100 text-green-800'
                                            : 'bg-red-100 text-red-800'
                                            }`}>
                                            {record.status}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                <div className="flex items-center justify-between px-6 py-4 border-t border-gray-200">
                    <div className="text-sm text-gray-600">
                        Showing results {startEntry}-{endEntry} of {totalEntries} Entries
                    </div>
                    <div className="flex items-center space-x-4">
                        <div className="flex items-center space-x-2">
                            <select
                                value={itemsPerPage}
                                onChange={(e) => setItemsPerPage(Number(e.target.value))}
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
                            <button
                                onClick={() => setCurrentPage(currentPage + 1)}
                                className="px-3 py-1 text-sm text-gray-600 border border-gray-300 rounded hover:bg-gray-50"
                                disabled={endEntry >= totalEntries}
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