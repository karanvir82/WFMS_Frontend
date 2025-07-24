'use client';
import React, { useState, useEffect } from "react";

interface AttendanceRecord {
    id: number;
    date: string;
    employee_name: string;
    clock_in: string;
    clock_out: string;
    working_hours: string;
    apply_waiver: string;
    status: 'approved' | 'rejected' | 'pending';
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

type SortField = 'date' | 'employee_name' | 'clock_in' | 'clock_out' | 'working_hours' | 'apply_waiver';

const AttendanceStatus: React.FC = () => {
    const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>([]);
    const [sortField, setSortField] = useState<SortField>('date');
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage, setItemsPerPage] = useState(10);
    const [isHoverPopupVisible, setIsHoverPopupVisible] = useState(false);
    const [popupPosition, setPopupPosition] = useState({ x: 0, y: 0 });

    const user: User = {
        name: "Vishal Kumar",
        phone: "+91 67686-52551",
        designation: "Technical",
        reported_to: {
            name: "Raghav Menon",
            avatar: "/api/placeholder/22/21"
        },
        avatar_initials: "VK",
        circle: "Circle-HP"
    };

    useEffect(() => {
        const mockData: AttendanceRecord[] = [
            { id: 1, date: "01-05-25", employee_name: "Akshay", clock_in: "09:30 AM", clock_out: "06:30 PM", working_hours: "9 Hours", apply_waiver: "Apply Waiver", status: "approved" },
            { id: 2, date: "02-05-25", employee_name: "Akhil", clock_in: "09:40 AM", clock_out: "07:00 PM", working_hours: "9 Hours", apply_waiver: "Apply Waiver", status: "pending" },
            { id: 3, date: "05-05-25", employee_name: "Jaspal", clock_in: "09:44 AM", clock_out: "00:00", working_hours: "00:00 Hours", apply_waiver: "Forget to mark evening attendance", status: "rejected" },
            { id: 4, date: "06-05-25", employee_name: "Aashish", clock_in: "09:30 AM", clock_out: "06:30 PM", working_hours: "9 Hours", apply_waiver: "Apply Waiver", status: "approved" },
            { id: 5, date: "01-05-25", employee_name: "Simar", clock_in: "09:30 AM", clock_out: "06:30 PM", working_hours: "9 Hours", apply_waiver: "Apply Waiver", status: "pending" },
            { id: 6, date: "02-05-25", employee_name: "Samit", clock_in: "09:40 AM", clock_out: "07:00 PM", working_hours: "9 Hours", apply_waiver: "Apply Waiver", status: "approved" },
            { id: 7, date: "05-05-25", employee_name: "Amit", clock_in: "09:44 AM", clock_out: "00:00", working_hours: "00:00 Hours", apply_waiver: "Forget to mark evening attendance", status: "rejected" },
            { id: 8, date: "06-05-25", employee_name: "Rohan", clock_in: "09:30 AM", clock_out: "06:30 PM", working_hours: "9 Hours", apply_waiver: "Apply Waiver", status: "pending" }
        ];
        setAttendanceRecords(mockData);
    }, []);

    const totalPages = Math.ceil(attendanceRecords.length / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = Math.min(startIndex + itemsPerPage, attendanceRecords.length);
    const currentRecords = attendanceRecords.slice(startIndex, endIndex);

    const handleSort = (field: SortField) => {
        setSortField(field);
    };

    const handleToggleHover = (event: React.MouseEvent) => {
        const rect = (event.target as HTMLElement).getBoundingClientRect();
        setPopupPosition({
            x: rect.left - 280,
            y: rect.top + window.scrollY
        });
        setIsHoverPopupVisible(true);
    };

    const handleToggleLeave = () => {
        setTimeout(() => {
            setIsHoverPopupVisible(false);
        }, 200);
    };

    const getStatusToggle = (status: string) => {
        if (status === 'approved') {
            return (
                <div className="relative inline-block w-10 h-5">
                    <div className="w-10 h-5 bg-green-500 rounded-full"></div>
                    <div className="absolute top-0.5 right-0.5 w-4 h-4 bg-white rounded-full shadow"></div>
                </div>
            );
        } else if (status === 'rejected') {
            return (
                <div className="relative inline-block w-10 h-5">
                    <div className="w-10 h-5 bg-red-500 rounded-full"></div>
                    <div className="absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow"></div>
                </div>
            );
        } else {
            return (
                <div className="relative inline-block w-10 h-5">
                    <div className="w-10 h-5 bg-gray-300 rounded-full"></div>
                    <div className="absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow"></div>
                </div>
            );
        }
    };

    return (
        <div className="relative bg-white min-h-screen" style={{ fontFamily: 'Poppins, sans-serif' }}>
            {/* Header */}
            <div className="flex justify-between items-center mb-2 px-4 pt-4">
                <div className="flex items-center">
                    <select className="text-2xl font-medium bg-transparent border-none outline-none cursor-pointer text-black">
                        <option>Attendance Record</option>
                        <option>Attendance Status</option>
                    </select>
                    <svg className="w-4 h-4 ml-2 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                    </svg>
                </div>
                <div className="flex gap-2">
                    <button className="px-6 py-2 bg-[#F7AC25] text-white font-medium text-sm rounded-md hover:bg-[#E8993F] flex items-center gap-2">
                        Mark Attendance
                        <div className="w-4 h-4 bg-white rounded-full flex items-center justify-center">
                            <span className="text-[#F7AC25] text-xs font-bold">+</span>
                        </div>
                    </button>
                    <button className="p-2 border border-gray-300 rounded-md text-gray-600 hover:bg-gray-100">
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
                                <span className="text-sm font-light bg-gray-100 px-3 py-1 rounded-lg">📅 April 17, 2025</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Table Container */}
            <div className="border border-gray-200 mx-4">
                <table className="w-full border-collapse">
                    <thead>
                        <tr className="bg-gray-100">
                            <th className="w-8 px-4 py-3 text-left border-b border-gray-200">
                                <svg className="w-3 h-3 text-gray-600" fill="currentColor" viewBox="0 0 20 20">
                                    <path d="M3 4a1 1 0 011-1h12a1 1 0 011 1v2a1 1 0 01-.293.707L12 11.414V15a1 1 0 01-.293.707l-2 2A1 1 0 018 17v-5.586L3.293 6.707A1 1 0 013 6V4z" />
                                </svg>
                            </th>
                            <th className="px-4 py-3 text-left text-sm font-normal text-gray-700 cursor-pointer hover:bg-gray-200 border-b border-gray-200" onClick={() => handleSort('date')}>
                                <div className="flex items-center gap-1">
                                    <span>Date</span>
                                    <span className="text-gray-400">↕</span>
                                </div>
                            </th>
                            <th className="px-4 py-3 text-left text-sm font-normal text-gray-700 cursor-pointer hover:bg-gray-200 border-b border-gray-200" onClick={() => handleSort('employee_name')}>
                                <div className="flex items-center gap-1">
                                    <span>Employee Name</span>
                                    <span className="text-gray-400">↕</span>
                                </div>
                            </th>
                            <th className="px-4 py-3 text-left text-sm font-normal text-gray-700 cursor-pointer hover:bg-gray-200 border-b border-gray-200" onClick={() => handleSort('clock_in')}>
                                <div className="flex items-center gap-1">
                                    <span>Clock In</span>
                                    <span className="text-gray-400">↕</span>
                                </div>
                            </th>
                            <th className="px-4 py-3 text-left text-sm font-normal text-gray-700 cursor-pointer hover:bg-gray-200 border-b border-gray-200" onClick={() => handleSort('clock_out')}>
                                <div className="flex items-center gap-1">
                                    <span>Clock Out</span>
                                    <span className="text-gray-400">↕</span>
                                </div>
                            </th>
                            <th className="px-4 py-3 text-left text-sm font-normal text-gray-700 cursor-pointer hover:bg-gray-200 border-b border-gray-200" onClick={() => handleSort('working_hours')}>
                                <div className="flex items-center gap-1">
                                    <span>Working Hours</span>
                                    <span className="text-gray-400">↕</span>
                                </div>
                            </th>
                            <th className="px-4 py-3 text-left text-sm font-normal text-gray-700 cursor-pointer hover:bg-gray-200 border-b border-gray-200" onClick={() => handleSort('apply_waiver')}>
                                <div className="flex items-center gap-1">
                                    <span>Apply Waiver</span>
                                    <span className="text-gray-400">↕</span>
                                </div>
                            </th>
                            <th className="px-4 py-3 text-left text-sm font-normal text-gray-700 border-b border-gray-200">
                                Approval Status
                            </th>
                            <th className="w-8 px-4 py-3 text-left border-b border-gray-200">
                                <svg className="w-3 h-3 text-gray-600" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
                                </svg>
                            </th>
                        </tr>
                    </thead>
                    <tbody>
                        {currentRecords.map((record, index) => (
                            <tr key={record.id} className={`border-b border-gray-200 hover:bg-gray-50 h-11 ${index === 1 ? 'bg-blue-50 border-blue-200' : ''}`}>
                                <td className="px-4 py-3"></td>
                                <td className="px-4 py-3 text-sm text-gray-600">{record.date}</td>
                                <td className="px-4 py-3 text-sm text-gray-600">{record.employee_name}</td>
                                <td className="px-4 py-3 text-sm text-gray-600">{record.clock_in}</td>
                                <td className="px-4 py-3 text-sm text-gray-600">{record.clock_out}</td>
                                <td className="px-4 py-3 text-sm text-gray-600">{record.working_hours}</td>
                                <td className="px-4 py-3 text-sm text-gray-600">{record.apply_waiver}</td>
                                <td className="px-4 py-3">
                                    <span
                                        className="cursor-pointer"
                                        onMouseEnter={handleToggleHover}
                                        onMouseLeave={handleToggleLeave}
                                    >
                                        {getStatusToggle(record.status)}
                                    </span>
                                </td>
                                <td className="px-4 py-3"></td>
                            </tr>
                        ))}
                    </tbody>
                </table>

                {/* Table Footer */}
                <div className="flex justify-between items-center p-4 bg-white">
                    <div className="text-sm text-gray-600">
                        Showing results {startIndex + 1}-{endIndex} of {attendanceRecords.length} entries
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
            </div>

            {/* Hover Popup Card */}
            {isHoverPopupVisible && (
                <div
                    className="fixed bg-white border border-gray-300 rounded-2xl shadow-lg p-3 w-64 z-50"
                    style={{
                        left: `${popupPosition.x}px`,
                        top: `${popupPosition.y}px`,
                        fontFamily: 'Inter, sans-serif'
                    }}
                    onMouseEnter={() => setIsHoverPopupVisible(true)}
                    onMouseLeave={() => setIsHoverPopupVisible(false)}
                >
                    <h4 className="text-xs font-medium text-black mb-2">Circle: HP</h4>
                    <a href="#" className="text-xs text-blue-600 block mb-3 hover:underline">I-HR-SIWA-ENB-9010</a>

                    {/* Map Preview */}
                    <div className="w-full h-24 bg-gray-200 border border-blue-100 rounded mb-3 flex items-center justify-center">
                        <span className="text-xs text-gray-500">Map Preview</span>
                    </div>

                    {/* Progress List */}
                    <div className="relative ml-5">
                        <div className="absolute left-[-10px] top-1 bottom-5 w-0.5"
                            style={{
                                background: 'repeating-linear-gradient(to bottom, #1763d0, #1763d0 3px, transparent 4px, transparent 8px)'
                            }}>
                        </div>

                        <ul className="space-y-5 list-none">
                            <li className="relative pl-2">
                                <div className="absolute left-[-16px] top-0.5 w-4 h-4 bg-white border-4 border-blue-600 rounded-full"></div>
                                <div className="text-xs text-black font-light">Completed Task</div>
                                <div className="text-xs text-black font-extralight mt-0.5">Survey1, Survey2</div>
                            </li>

                            <li className="relative pl-2">
                                <div className="absolute left-[-16px] top-0.5 w-4 h-4 bg-white border-4 border-blue-600 rounded-full"></div>
                                <div className="text-xs text-black font-light">Approved by Project Manager</div>
                                <div className="text-xs text-black font-extralight mt-0.5">Remarks by PM</div>
                            </li>

                            <li className="relative pl-2">
                                <div className="absolute left-[-16px] top-0.5 w-4 h-4 bg-white border-2 border-blue-600 rounded-full"></div>
                                <div className="text-xs text-black font-light">Pending from Delivery Head</div>
                                <div className="text-xs text-black font-extralight mt-0.5">Remarks by DH</div>
                            </li>

                            <li className="relative pl-2">
                                <div className="absolute left-[-16px] top-0.5 w-4 h-4 bg-white border-2 border-blue-600 rounded-full"></div>
                                <div className="text-xs text-black font-light">Pending from HR</div>
                                <div className="text-xs text-black font-extralight mt-0.5">Remarks by HR</div>
                            </li>
                        </ul>
                    </div>

                    {/* User Info at Bottom */}
                    <div className="flex items-center gap-2 mt-4">
                        <div className="w-6 h-6 bg-gray-300 rounded-full border-2 border-blue-600 overflow-hidden">
                            <img src="/api/placeholder/22/21" alt="User" className="w-full h-full object-cover" />
                        </div>
                        <div className="flex-1">
                            <div className="text-xs font-normal">Raghav Menon</div>
                            <div className="text-xs font-light">Engineer</div>
                        </div>
                        <div className="flex gap-1">
                            <div className="w-5 h-3 bg-green-500 rounded-full"></div>
                            <div className="w-5 h-3 bg-red-500 rounded-full"></div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AttendanceStatus;